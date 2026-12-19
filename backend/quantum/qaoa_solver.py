import itertools
import time
import numpy as np

from collections import Counter
from scipy.optimize import minimize

from qiskit import QuantumCircuit, transpile
from qiskit.circuit.library import DiagonalGate
from qiskit.quantum_info import Statevector
from qiskit_aer import AerSimulator

from backend.classical.route_solver import CITIES, distance


def run_qaoa(
    selected,
    shots=4096,
    layers=3,
    restarts=5,
    max_iterations=250
):
    """
    Multi-start QAOA-inspired route optimization.

    Uses:
    - Qiskit QuantumCircuit
    - Statevector simulation
    - Qiskit Aer measurement
    - COBYLA optimization
    - Multiple random initializations

    Note:
    This is a compact route-index encoding experiment,
    not a standard constrained TSP QAOA implementation.
    """

    start_time = time.perf_counter()

    # ----------------------------------
    # 1. INPUT VALIDATION
    # ----------------------------------

    if not 2 <= len(selected) <= 5:
        raise ValueError("Select between 2 and 5 cities.")

    if len(set(selected)) != len(selected):
        raise ValueError("Duplicate cities are not allowed.")

    for city in selected:
        if city not in CITIES:
            raise ValueError(f"Unknown city: {city}")

    if layers < 1:
        raise ValueError("Layers must be at least 1.")

    if restarts < 1:
        raise ValueError("Restarts must be at least 1.")

    # ----------------------------------
    # 2. GENERATE POSSIBLE ROUTES
    # ----------------------------------

    routes = [
        (selected[0],) + tuple(order)
        for order in itertools.permutations(selected[1:])
    ]

    route_costs = np.array([
        sum(
            distance(a, b)
            for a, b in zip(route, route[1:])
        )
        for route in routes
    ], dtype=float)

    number_of_routes = len(routes)

    # Classical exact optimum for benchmarking.
    optimal_index = int(np.argmin(route_costs))
    optimal_route = routes[optimal_index]
    optimal_distance = float(route_costs[optimal_index])

    # ----------------------------------
    # 3. QUANTUM ENCODING
    # ----------------------------------

    number_of_qubits = max(
        1,
        int(np.ceil(np.log2(number_of_routes)))
    )

    state_count = 2 ** number_of_qubits

    maximum_cost = max(float(np.max(route_costs)), 1.0)

    normalized_costs = route_costs / maximum_cost

    # Invalid binary encodings receive a penalty.
    energies = np.ones(state_count, dtype=float) * 1.5

    energies[:number_of_routes] = normalized_costs

    # ----------------------------------
    # 4. QUANTUM CIRCUIT
    # ----------------------------------

    def create_circuit(parameters, measured=False):

        circuit = QuantumCircuit(number_of_qubits)

        # Initial superposition.
        circuit.h(range(number_of_qubits))

        gammas = parameters[:layers]
        betas = parameters[layers:]

        for gamma, beta in zip(gammas, betas):

            # Cost Hamiltonian phase separator.
            phases = np.exp(-1j * gamma * energies)

            circuit.append(
                DiagonalGate(phases),
                range(number_of_qubits)
            )

            # X mixer.
            for qubit in range(number_of_qubits):
                circuit.rx(2 * beta, qubit)

        if measured:
            circuit.measure_all()

        return circuit

    # ----------------------------------
    # 5. EXPECTATION VALUE
    # ----------------------------------

    def objective(parameters):

        circuit = create_circuit(parameters)

        probabilities = Statevector.from_instruction(
            circuit
        ).probabilities()

        return float(
            np.dot(probabilities, energies)
        )

    # ----------------------------------
    # 6. MULTI-START OPTIMIZATION
    # ----------------------------------

    rng = np.random.default_rng(42)

    best_parameters = None
    best_expectation = float("inf")

    total_iterations = 0
    restart_results = []

    for restart in range(restarts):

        initial_parameters = rng.uniform(
            0,
            2 * np.pi,
            size=2 * layers
        )

        optimization = minimize(
            objective,
            initial_parameters,
            method="COBYLA",
            options={
                "maxiter": max_iterations,
                "rhobeg": 0.5,
                "tol": 1e-5
            }
        )

        total_iterations += int(optimization.nfev)

        restart_results.append({
            "restart": restart + 1,
            "expectation": round(
                float(optimization.fun),
                6
            ),
            "iterations": int(optimization.nfev),
            "success": bool(optimization.success)
        })

        if optimization.fun < best_expectation:

            best_expectation = float(optimization.fun)

            best_parameters = optimization.x.copy()

    # ----------------------------------
    # 7. FINAL QUANTUM MEASUREMENT
    # ----------------------------------

    final_circuit = create_circuit(
        best_parameters,
        measured=True
    )

    simulator = AerSimulator()

    compiled = transpile(
        final_circuit,
        simulator
    )

    job = simulator.run(
        compiled,
        shots=shots
    )

    counts = job.result().get_counts()

    # ----------------------------------
    # 8. DECODE MEASUREMENT RESULTS
    # ----------------------------------

    valid_counts = Counter()

    for bitstring, count in counts.items():

        index = int(
            bitstring.replace(" ", ""),
            2
        )

        if index < number_of_routes:

            valid_counts[index] += count

    if not valid_counts:

        raise RuntimeError(
            "No valid route measured. Increase shots or restarts."
        )

    # Select the lowest-cost route actually measured.
    measured_best_index = min(
        valid_counts.keys(),
        key=lambda index: route_costs[index]
    )

    measured_best_distance = float(
        route_costs[measured_best_index]
    )

    measured_best_route = routes[measured_best_index]

    # ----------------------------------
    # 9. PERFORMANCE METRICS
    # ----------------------------------

    valid_shots = sum(valid_counts.values())

    total_shots = sum(counts.values())

    valid_probability = (
        valid_shots / total_shots
        if total_shots
        else 0.0
    )

    optimal_measurements = valid_counts.get(
        optimal_index,
        0
    )

    optimal_success_probability = (
        optimal_measurements / total_shots
        if total_shots
        else 0.0
    )

    optimality_gap = (
        (
            measured_best_distance - optimal_distance
        ) / optimal_distance * 100
        if optimal_distance > 0
        else 0.0
    )

    elapsed_ms = (
        time.perf_counter() - start_time
    ) * 1000

    # ----------------------------------
    # 10. RETURN RESULTS
    # ----------------------------------

    return {

        "route": list(measured_best_route),

        "distance_km": round(
            measured_best_distance,
            2
        ),

        "execution_time_ms": round(
            elapsed_ms,
            3
        ),

        "method": (
            "Multi-start QAOA-inspired optimization "
            "+ Qiskit Aer Simulator"
        ),

        "quantum_status": "SUCCESS",

        "shots": shots,

        "layers": layers,

        "qubits": number_of_qubits,

        "iterations": total_iterations,

        "restarts": restarts,

        "circuit_depth": int(
            final_circuit.depth()
        ),

        "counts": dict(counts),

        # Additional research metrics.

        "optimal_distance_km": round(
            optimal_distance,
            2
        ),

        "optimal_route": list(optimal_route),

        "optimality_gap_percent": round(
            optimality_gap,
            4
        ),

        "valid_measurement_probability": round(
            valid_probability,
            4
        ),

        "optimal_solution_probability": round(
            optimal_success_probability,
            4
        ),

        "best_expectation": round(
            best_expectation,
            6
        ),

        "restart_results": restart_results,

        "note": (
            "This is a QAOA-inspired route-index encoding "
            "experiment simulated on classical hardware. "
            "The exact classical solution is used as a benchmark. "
            "Quantum advantage has not been established."
        )
    }


def get_quantum_status():

    return {

        "available": True,

        "version": "Qiskit 2.6.3",

        "simulator": "AerSimulator",

        "algorithm": "Multi-start QAOA-inspired optimization",

        "message": "Quantum optimization simulator ready."

    }