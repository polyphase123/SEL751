# SEL-751 Feeder Protection Relay Simulator

An interactive, high-fidelity simulator of the Schweitzer Engineering Laboratories (SEL) SEL-751 Feeder Protection Relay.

## Key Features Simulated

1. **Dual Display Operation**:
   - **Standard 2x16 LCD Screen**: Navigate real menus (Meter, Events, Targets, Control, Status, Settings) using the physical Up/Down/Left/Right/Esc/Ent keys. Access security locks simulated (Password is `OTTER` or `2`).
   - **5" Graphical Touchscreen**: Intersect with detailed view panels including:
     - *Single-Line Mimic Diagram* showing live active breakers and current line sensors.
     - *Tabular Metering Panel* displaying current, voltage, active/reactive power, and PF.
     - *Vector Phasor Plot* representing phase rotation vectors in real-time.
     - *Sequential Events Recorder (SER)* tracking trip elements and state operations.
     - *Settings Panel* allowing quick configurations of elements.

2. **Full Signal Injector Panel**:
   - Inject currents ($Ia, Ib, Ic, Ig$) and voltages ($Va, Vb, Vc$).
   - Quick fault buttons: normal load, phase unbalance, phase A-to-ground fault, phase-to-phase fault, 3-phase fault, underfrequency, overvoltage.
   - Arc-Flash simulation: triggering high-speed fiber optical light sensing trips.

3. **Protection & Logic Simulation**:
   - **50P/50G**: Phase/ground instantaneous overcurrent tripping.
   - **51P**: Phase time overcurrent tripping modeled on Very Inverse curve equations.
   - **27P/59P**: Undervoltage and overvoltage trips.
   - **81U/81O**: Frequency element trips.
   - **50BF**: Breaker Failure alarm.
   - **79**: Automatic Reclosing sequence attempts and locks.

---

## How to Run

### Option 1: Double Click (Standalone Browser Mode)
Simply open the file `src/main/resources/static/index.html` directly in any web browser. Settings and events will save directly to browser LocalStorage.

### Option 2: Run via Python Server
Run the command below in the project directory, then visit `http://localhost:8000`:
```bash
python3 -m http.server -d src/main/resources/static/ 8000
```

### Option 3: Run via Java Server
If a Java Runtime is installed:
```bash
# Compile and run
java src/main/java/com/sel/simulator/Sel751SimulatorServer.java
```
Then visit `http://localhost:8080` in your web browser. Settings and events will be synchronized and written to `settings.json` and `events.json` files in the project folder.
