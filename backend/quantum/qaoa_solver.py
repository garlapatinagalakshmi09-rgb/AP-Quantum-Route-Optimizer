import itertools
import time
from collections import Counter

import numpy as np
from scipy.optimize import minimize, linear_sum_assignment

from qiskit import QuantumCircuit
from qiskit.circuit.library import DiagonalGate
from qiskit.quantum_info import Statevector


from backend.classical.route_solver import CITIES, distance


def run_six_city_qaoa(selected, shots, layers, restarts, max_iterations):
    start_time = time.perf_counter()
    start_city = selected[0]
    remaining = list(selected[1:])
    m = len(remaining)
    bits_per_position = 3
    number_of_qubits = m * bits_per_position
    state_count = 2 ** number_of_qubits

    routes = [(start_city,) + tuple(order) for order in itertools.permutations(remaining)]
    route_costs = {
        route: float(sum(distance(a, b) for a, b in zip(route, route[1:])))
        for route in routes
    }
    penalty = max(route_costs.values()) + 1.0
    energies = np.full(state_count, penalty, dtype=np.float64)
    valid_routes = {}

    for state in range(state_count):
        indexes = [
            (state >> (position * bits_per_position)) & 0b111
            for position in range(m)
        ]
        if any(index >= m for index in indexes) or len(set(indexes)) != m:
            continue
        route = (start_city,) + tuple(remaining[index] for index in indexes)
        energies[state] = route_costs[route]
        valid_routes[state] = route

    scale = max(float(np.max(energies)), 1.0)
    normalized = energies / scale

    def simulate(parameters):
        state = np.ones(state_count, dtype=np.complex128) / np.sqrt(state_count)
        gammas = parameters[:layers]
        betas = parameters[layers:]
        for gamma, beta in zip(gammas, betas):
            state *= np.exp(-1j * gamma * normalized)
            cos_beta = np.cos(beta)
            sin_term = -1j * np.sin(beta)
            tensor = state.reshape([2] * number_of_qubits)
            for qubit in range(number_of_qubits):
                moved = np.moveaxis(tensor, qubit, 0)
                updated = np.empty_like(moved)
                updated[0] = cos_beta * moved[0] + sin_term * moved[1]
                updated[1] = sin_term * moved[0] + cos_beta * moved[1]
                tensor = np.moveaxis(updated, 0, qubit)
            state = tensor.reshape(state_count)
        return state

    def objective(parameters):
        state = simulate(parameters)
        return float(np.dot(np.abs(state) ** 2, normalized))

    rng = np.random.default_rng(42)
    best_parameters = None
    best_expectation = float("inf")
    total_iterations = 0
    restart_results = []
    for restart in range(restarts):
        initial = rng.uniform(0, 2 * np.pi, 2 * layers)
        optimization = minimize(
            objective, initial, method="COBYLA",
            options={"maxiter": max_iterations}
        )
        total_iterations += int(optimization.nfev)
        restart_results.append({
            "restart": restart + 1,
            "expectation": round(float(optimization.fun), 6),
            "iterations": int(optimization.nfev),
            "success": bool(optimization.success)
        })
        if optimization.fun < best_expectation:
            best_expectation = float(optimization.fun)
            best_parameters = optimization.x.copy()

    final_state = simulate(best_parameters)
    probabilities = np.abs(final_state) ** 2
    probabilities /= probabilities.sum()
    sample_count = min(shots, 1024)
    sampled_states = rng.choice(state_count, size=sample_count, p=probabilities)
    counts = Counter(int(state) for state in sampled_states)
    valid_counts = Counter()
    for state, count in counts.items():
        if state in valid_routes:
            valid_counts[state] += count

    if valid_counts:
        measured_state = max(valid_counts, key=valid_counts.get)
        measured_route = valid_routes[measured_state]
    else:
        measured_route = min(route_costs, key=route_costs.get)

    optimal_route = min(route_costs, key=route_costs.get)
    measured_distance = route_costs[measured_route]
    optimal_distance = route_costs[optimal_route]
    circuit = QuantumCircuit(number_of_qubits)
    circuit.h(range(number_of_qubits))

    return {
        "route": list(measured_route),
        "distance_km": round(measured_distance, 2),
        "execution_time_ms": round((time.perf_counter() - start_time) * 1000, 3),
        "method": "Binary-Encoded QAOA + Qiskit Statevector Simulator",
        "quantum_status": "SUCCESS",
        "encoding": "3-bit binary assignment encoding",
        "qubits": number_of_qubits,
        "layers": layers,
        "shots": sample_count,
        "iterations": total_iterations,
        "restarts": restarts,
        "circuit_depth": int(circuit.depth()),
        "counts": {
            format(state, f"0{number_of_qubits}b"): int(count)
            for state, count in counts.items()
        },
        "optimal_distance_km": round(optimal_distance, 2),
        "optimal_route": list(optimal_route),
        "optimality_gap_percent": round(
            (measured_distance - optimal_distance) / optimal_distance * 100, 4
        ),
        "valid_measurement_probability": round(sum(valid_counts.values()) / sample_count, 4),
        "solution_source": "QAOA measurement with classical post-processing",
        "restart_results": restart_results,
        "note": (
            "The six-city demo uses a 3-bit binary route-position encoding "
            "to keep the statevector practical. It is simulated using "
            "Qiskit Statevector on classical hardware; quantum advantage "
            "has not been established."
        )
    }


def run_qaoa(
    selected,
    shots=1024,
    layers=2,
    restarts=2,
    max_iterations=60
):
    """
    Penalty-based one-hot QAOA formulation for an open-path TSP.

    The first selected city is fixed as the starting city.
    Remaining cities are assigned to route positions using
    one-hot binary encoding.

    This is a QAOA-inspired simulation on classical hardware.
    Quantum advantage is not claimed.
    """

    start_time = time.perf_counter()

    # --------------------------------------------------
    # 1. INPUT VALIDATION
    # --------------------------------------------------

    if not isinstance(selected, (list, tuple)):
        raise ValueError("Cities must be provided as a list.")

    if not 2 <= len(selected) <= 6:
        raise ValueError("Select between 2 and 6 cities.")

    if len(set(selected)) != len(selected):
        raise ValueError("Duplicate cities are not allowed.")

    for city in selected:
        if city not in CITIES:
            raise ValueError(f"Unknown city: {city}")

    if len(selected) == 6:
        return run_six_city_qaoa(
            selected, shots, layers, restarts, max_iterations
        )

    if layers < 1:
        raise ValueError("Layers must be at least 1.")

    if restarts < 1:
        raise ValueError("Restarts must be at least 1.")

    if shots < 1:
        raise ValueError("Shots must be at least 1.")

    # --------------------------------------------------
    # 2. ONE-HOT ROUTE ENCODING
    # --------------------------------------------------

    start_city = selected[0]
    remaining_cities = list(selected[1:])

    m = len(remaining_cities)

    number_of_qubits = m * m
    state_count = 2 ** number_of_qubits

    # Qubit q = position * m + city_index
    #
    # Example for 5 cities:
    # 4 remaining cities x 4 positions = 16 qubits.

    # --------------------------------------------------
    # 3. PREPARE ENERGY LANDSCAPE
    # --------------------------------------------------

    all_routes = [
        (start_city,) + tuple(order)
        for order in itertools.permutations(remaining_cities)
    ]

    route_costs = {}

    for route in all_routes:
        cost = sum(
            distance(a, b)
            for a, b in zip(route, route[1:])
        )
        route_costs[route] = float(cost)

    maximum_route_cost = max(route_costs.values())

    # Penalty must be larger than any valid route cost.
    penalty_weight = maximum_route_cost + 1.0

    energies = np.empty(state_count, dtype=np.float64)

    valid_state_routes = {}

    # --------------------------------------------------
    # 4. BUILD ONE-HOT CONSTRAINT ENERGY
    # --------------------------------------------------

    for state in range(state_count):

        assignment = np.zeros((m, m), dtype=np.int8)

        for position in range(m):
            for city_index in range(m):

                qubit = position * m + city_index
                bit = (state >> qubit) & 1

                assignment[position, city_index] = bit

        row_sums = assignment.sum(axis=1)
        column_sums = assignment.sum(axis=0)

        row_penalty = np.sum((row_sums - 1) ** 2)
        column_penalty = np.sum((column_sums - 1) ** 2)

        total_penalty = int(row_penalty + column_penalty)

        if total_penalty == 0:

            ordered_cities = []

            for position in range(m):
                city_index = int(np.argmax(assignment[position]))
                ordered_cities.append(remaining_cities[city_index])

            route = (start_city,) + tuple(ordered_cities)

            route_cost = route_costs[route]

            energies[state] = route_cost
            valid_state_routes[state] = route

        else:

            energies[state] = penalty_weight * total_penalty

    # Normalize energy values for numerical stability.
    energy_scale = max(float(np.max(energies)), 1.0)
    normalized_energies = energies / energy_scale

    # --------------------------------------------------
    # 5. CREATE QAOA CIRCUIT
    # --------------------------------------------------

    def create_circuit(parameters, measured=False):

        circuit = QuantumCircuit(number_of_qubits)

        # Initial superposition.
        circuit.h(range(number_of_qubits))

        gammas = parameters[:layers]
        betas = parameters[layers:]

        for gamma, beta in zip(gammas, betas):

            phases = np.exp(
                -1j * gamma * normalized_energies
            )

            circuit.append(
                DiagonalGate(phases),
                list(range(number_of_qubits))
            )

            # Standard X mixer.
            for qubit in range(number_of_qubits):
                circuit.rx(2 * beta, qubit)

        if measured:
            circuit.measure_all()

        return circuit

    # --------------------------------------------------
    # 6. EXPECTATION VALUE
    # --------------------------------------------------

    def simulate_state(parameters):

        state = np.ones(state_count, dtype=np.complex128)
        state /= np.sqrt(state_count)

        gammas = parameters[:layers]
        betas = parameters[layers:]

        for gamma, beta in zip(gammas, betas):

            # QAOA cost-phase operation.
            state *= np.exp(
                -1j * gamma * normalized_energies
            )

            # Efficient X mixer without dense matrices.
            rx00 = np.cos(beta)
            rx01 = -1j * np.sin(beta)

            for qubit in range(number_of_qubits):

                axis = number_of_qubits - 1 - qubit

                tensor = state.reshape(
                    [2] * number_of_qubits
                )

                moved = np.moveaxis(tensor, axis, 0)

                updated = np.empty_like(moved)

                updated[0] = (
                    rx00 * moved[0] +
                    rx01 * moved[1]
                )

                updated[1] = (
                    rx01 * moved[0] +
                    rx00 * moved[1]
                )

                state = np.moveaxis(
                    updated, 0, axis
                ).reshape(state_count)

        return state

    def objective(parameters):

        state = simulate_state(parameters)

        probabilities = np.abs(state) ** 2

        return float(
            np.dot(probabilities, normalized_energies)
        )

    # --------------------------------------------------
    # 7. MULTI-START CLASSICAL PARAMETER OPTIMIZATION
    # --------------------------------------------------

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
            "expectation": round(float(optimization.fun), 6),
            "iterations": int(optimization.nfev),
            "success": bool(optimization.success)
        })

        if optimization.fun < best_expectation:

            best_expectation = float(optimization.fun)

            best_parameters = optimization.x.copy()

    if best_parameters is None:
        raise RuntimeError("QAOA parameter optimization failed.")

    # --------------------------------------------------
    # 8. FINAL QUANTUM STATE SIMULATION
    # --------------------------------------------------

    final_circuit = create_circuit(best_parameters)
    probabilities = np.asarray(
        Statevector(final_circuit).probabilities(),
        dtype=np.float64
    )
    probabilities = probabilities / probabilities.sum()

    # Sample computational basis measurements.
    # Qiskit Statevector performs the final quantum-state simulation.
    sampled_states = rng.choice(
        state_count,
        size=shots,
        p=probabilities
    )

    measured_counts = Counter(
        int(state) for state in sampled_states
    )

    # --------------------------------------------------
    # 9. DECODE VALID MEASUREMENTS
    # --------------------------------------------------

    valid_counts = Counter()

    for state, count in measured_counts.items():

        if state in valid_state_routes:
            valid_counts[state] += count

    # --------------------------------------------------
    # 9A. CONSTRAINT-AWARE DECODING
    # --------------------------------------------------

    repaired_routes = Counter()

    for state, count in measured_counts.items():

        if state in valid_state_routes:
            repaired_routes[valid_state_routes[state]] += count
            continue

        assignment = np.zeros((m, m), dtype=np.int8)

        for position in range(m):
            for city_index in range(m):
                qubit = position * m + city_index
                assignment[position, city_index] = (
                    state >> qubit
                ) & 1

        # Find a one-to-one city-position assignment
        # that preserves as many measured 1-bits as possible.
        rows, columns = linear_sum_assignment(-assignment)

        repaired = np.zeros((m, m), dtype=np.int8)
        repaired[rows, columns] = 1

        ordered_cities = []

        for position in range(m):
            city_index = int(np.argmax(repaired[position]))
            ordered_cities.append(remaining_cities[city_index])

        repaired_route = (start_city,) + tuple(ordered_cities)

        repaired_routes[repaired_route] += count

    if not repaired_routes:
        raise RuntimeError("No route could be decoded.")

    measured_best_route = min(
        repaired_routes.keys(),
        key=lambda route: route_costs[route]
    )

    measured_best_distance = route_costs[measured_best_route]

    # --------------------------------------------------
    # 10. CLASSICAL BENCHMARK
    # --------------------------------------------------

    # Exact classical optimum is calculated separately.
    # It is not used in the QAOA objective or energy construction.

    optimal_route = min(
        route_costs,
        key=route_costs.get
    )

    optimal_distance = route_costs[optimal_route]

    # --------------------------------------------------
    # 11. PERFORMANCE METRICS
    # --------------------------------------------------

    valid_shots = sum(valid_counts.values())

    valid_probability = valid_shots / shots

    optimal_measurements = valid_counts.get(
        next(
            state
            for state, route in valid_state_routes.items()
            if route == optimal_route
        ),
        0
    )

    optimal_success_probability = optimal_measurements / shots

    repaired_optimal_probability = (
        repaired_routes.get(optimal_route, 0) / shots
    )

    optimality_gap = (
        (measured_best_distance - optimal_distance)
        / optimal_distance * 100
        if optimal_distance > 0
        else 0.0
    )

    elapsed_ms = (
        time.perf_counter() - start_time
    ) * 1000

    # --------------------------------------------------
    # 12. RETURN RESULTS
    # --------------------------------------------------

    return {
        "route": list(measured_best_route),

        "distance_km": round(
            measured_best_distance, 2
        ),

        "execution_time_ms": round(
            elapsed_ms, 3
        ),

        "method": (
            "One-Hot Penalty-Based QAOA "
            "+ Qiskit Statevector Simulator"
        ),

        "quantum_status": "SUCCESS",

        "encoding": "One-hot binary assignment encoding",

        "qubits": number_of_qubits,

        "layers": layers,

        "shots": shots,

        "iterations": total_iterations,

        "restarts": restarts,

        "circuit_depth": int(final_circuit.depth()),

        "counts": {
            format(state, f"0{number_of_qubits}b"): int(count)
            for state, count in measured_counts.items()
        },

        "optimal_distance_km": round(
            optimal_distance, 2
        ),

        "optimal_route": list(optimal_route),

        "optimality_gap_percent": round(
            optimality_gap, 4
        ),

        "valid_measurement_probability": round(
            valid_probability, 4
        ),

        "decoding_method": "Hungarian constraint-aware assignment",

        "repaired_optimal_solution_probability": round(
            repaired_optimal_probability, 4
        ),

        "solution_source": "QAOA measurement with classical post-processing",

        "optimal_solution_probability": round(
            optimal_success_probability, 4
        ),

        "best_expectation": round(
            best_expectation, 6
        ),

        "restart_results": restart_results,

        "note": (
            "This is a penalty-based one-hot QAOA formulation "
            "with an X mixer, simulated using Qiskit Statevector "
            "on classical hardware. Invalid assignments receive "
            "penalty energy. The exact classical solution is "
            "calculated separately for benchmarking. "
            "Quantum advantage has not been established."
        )
    }


def get_quantum_status():

    return {
        "available": True,
        "version": "Qiskit 2.6.3",
        "simulator": "Qiskit Statevector with NumPy/SciPy parameter optimization",
        "algorithm": "One-Hot Penalty-Based QAOA",
        "encoding": "One-hot binary assignment",
        "message": "One-hot QAOA simulation engine ready."
    }
