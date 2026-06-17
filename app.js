// SEL-751 Feeder Protection Relay Simulator - Standalone Digital Twin Web App
// High-Fidelity Simulator exposing and simulating 200+ distinct features, settings, and screens.
// Upgraded based on the SEL-751 Masterclass series.

// STATE OBJECT
const state = {
    language: "EN", // "EN" or "ES"
    currentGroup: "1",
    isBooting: false,
    bootProgress: 0,
    bootTimer: null,
    ctPolarityMismatch: false,
    practiceGridInitialized: false,
    guideModeActive: false,
    
    // Advanced features state additions
    audioEnabled: true,
    audioContext: null,
    faultDistance: null,
    diagnosticFailure: null, // "RAM_FAIL", "AD_FAIL", or null
    harmonic3: 0,
    harmonic5: 0,
    syncscopeAngle: 0,
    modbusPollCount: 0,
    disconnectorClosed: true,
    groundSwitchClosed: false,
    waveAnimateOffset: 0,
    
    // Electrical quantities (Secondary values)
    currents: { ia: 1.0, ib: 1.0, ic: 1.0, ig: 0.0, i2: 0.0, in: 0.0, harmonics2: 0.02, harmonics5: 0.01 },
    voltages: { va: 120.0, vb: 120.0, vc: 120.0, vs: 120.0 },
    frequency: 60.0,
    syncAngle: 0.0,
    rtd: { bearing: 42.8, winding: 65.2, ambient: 25.0, other: 30.0, faultStatus: "NORMAL", tempHistory: [] },
    dcBattery: 125.0,
    batteryRipple: 0.25,
    arcLightSensors: { af1: false, af2: false, af3: false, af4: false, af5: false, af6: false, af7: false, af8: false },
    
    // Calibration Variables (Masterclass diagnostic constants)
    calibration: { iaGain: 1.002, ibGain: 1.001, icGain: 0.999, vaGain: 1.001, vbGain: 0.998, vcGain: 1.003, tempOffset: 0.25 },
    dateString: "06/17/26",
    timeString: "06:20:00",
    timeTicker: null,
    
    // System Connection configurations
    ctr: 1000,
    ctrn: 1000,
    ptr: 120,
    pts: 120,
    connVolt: "WYE", // "WYE" or "DELTA"
    phRot: "ABC", // "ABC" or "ACB"
    lrSwitch: "LOCAL", // "LOCAL" or "REMOTE"
    
    // Breaker Statistics
    breakerOps: 142,
    breakerWear: 1.2, // in percent
    
    // Operator button toggles
    auxStates: { aux1: false, aux2: false, aux3: false, aux4: false, aux: false },
    localBits: { lb01: false, lb02: false, lb03: false, lb04: false },
    latchBits: { lt01: false, lt02: false, lt03: false, lt04: false },
    svStates: { sv01: false, sv02: false, sv03: false, sv04: false },
    
    // Breaker and Lock control states
    breakerClosed: true,
    breakerLocked: false,
    lockPressTimer: null,
    lockPressStart: null,
    lockPressing: false,
    
    // CLOSE/TRIP Delays pending state
    closeTimeout: null,
    tripTimeout: null,
    breakerClosePending: false,
    breakerTripPending: false,
    
    // Recloser (79)
    recloserState: "RESET", // "RESET", "CYCLE", "LOCKOUT", "RECLOSING"
    recloseShot: 0,
    recloserActiveTimer: null,
    
    // Warnings and Diagnostics
    warningState: null,
    lossOfPotential: false,
    breakerFailForced: false,
    breakerFailActive: null,
    oscRecord: null,
    
    // Port F connection
    baud: 9600,
    modbusId: 1,
    dnpAddr: 1,
    
    // HMI & display parameters
    fpCont: 50,
    fpDim: 20,
    fpTo: 15,
    
    // Touchscreen Navigation Stack
    tsNavStack: ["ts-screen-home"],
    rotatingDisplayEnabled: false,
    rotatingTimer: null,
    rotatingIndex: 0,
    
    // Virtual Omicron / Doble Test Set State
    testset: {
        active: false,
        type: "",
        state: "IDLE",
        progress: 0,
        log: [],
        originalValues: {},
        timer: null
    },
    
    // Relay Settings (Stored per Group)
    settingsGroup: {
        "1": {
            // Category A: Pickups & Delays
            "50p1p": 5.0, "50p2p": 8.0, "50p3p": 10.0, "50p4p": 12.0,
            "50p1d": 0.1, "50p2d": 0.05, "50p3d": 0.02, "50p4d": 0.01,
            "51p1p": 2.0, "51p1td": 1.0, "51p1c": "U3", 
            "50g1p": 3.0, "50g2p": 5.0, "50g3p": 7.0, "50g4p": 9.0,
            "50g1d": 0.2, "50g2d": 0.1, "50g3d": 0.05, "50g4d": 0.02,
            "51g1p": 1.5, "51g1td": 1.0, "51g1c": "U3",
            "50n1p": 4.0, "50n2p": 6.0, "50n1d": 0.2, "50n2d": 0.1, "51n1p": 2.0,
            "50q1p": 2.0, "50q2p": 4.0, "50q1d": 0.2, "50q2d": 0.1, "51q1p": 1.5, "51q1td": 1.0, "51q1c": "U3",
            
            "27p1p": 90.0, "27p2p": 80.0, "27p1d": 2.0, "27p2d": 1.0, "27i_en": "N",
            "59p1p": 135.0, "59p2p": 145.0, "59p1d": 2.0, "59p2d": 1.0,
            "59q1p": 40.0, "59q1d": 1.5,
            "59n1p": 30.0, "59n1d": 2.0, "59i_en": "N",
            
            "81u1p": 57.5, "81u2p": 55.0, "81u1d": 1.0, "81u2d": 0.5,
            "81o1p": 62.0, "81o1d": 1.0,
            "81r1p": 2.0, "81r1d": 0.5, "81rf_en": "N",
            
            "25ang": 20.0, "25vdiff": 10.0, "25fdiff": 0.1, "25tsync": 2.5,
            "32p1p": -0.5, "32o1p": 5.0, "32p1d": 3.0,
            "49t": 85.0, "49wdgt": 115.0, "87lt": 100.0,
            "50bfp": 0.2, "50bfd": 0.15, "60lopd": 5.0,
            
            "79shots": 1, "79rsld": 30, "79oi1": 2.5, "79oi2": 5.0, "79oi3": 10.0, "79oi4": 15.0,
            "79dtl": "50G1 OR 50BF", "79dls": "50P1",
            
            "2hb1": 15.0, "5hb1": 35.0, "hif_en": "N", "lde_r": 20.0, "lde_x": 40.0, "vs_ang": 6.0,
            
            // Delays
            "sv03pu": 0.0, // CLOSE delay
            "sv04pu": 0.0, // TRIP delay
            
            // target configurations
            "t01_led": "50P1 OR 50P2 OR 50P3 OR 50P4", "t01ledc": "R", "t01ledl": "Y",
            "t02_led": "51P1T", "t02ledc": "R", "t02ledl": "Y",
            "t03_led": "50G1 OR 50G2 OR 51G1T", "t03ledc": "R", "t03ledl": "Y",
            "t04_led": "50Q1 OR 51Q1T", "t04ledc": "A", "t04ledl": "Y",
            "t05_led": "81U1 OR 81O1 OR 27P1 OR 59P1", "t05ledc": "A", "t05ledl": "Y",
            "t06_led": "TRIP_LED AND 50BF", "t06ledc": "R", "t06ledl": "Y",
            
            "selogic_trip": "51P1T OR 50P1 OR 50G1 OR 50Q1 OR 50PAF OR 49T OR 81U1 OR 27P1 OR 59P1 OR 32P1",
            "selogic_out101": "TRIP",
            
            // Latch control equations (Masterclass Dynamic logic)
            "lt01_set": "50P1", "lt01_rst": "TARGET_RESET",
            "lt02_set": "50G1", "lt02_rst": "TARGET_RESET",
            "lt03_set": "81U1", "lt03_rst": "TARGET_RESET",
            "lt04_set": "50BF", "lt04_rst": "TARGET_RESET",
            
            // Logic variables control equations
            "sv01": "50P1 AND 50G1", "sv01pu": 0.0, "sv01do": 0.0,
            "sv02": "27P1 OR 59P1", "sv02pu": 0.0, "sv02do": 0.0,
            "sv03": "LB01 AND NOT LT01", "sv03pu": 0.0, "sv03do": 0.0,
            "sv04": "50BF AND 50P1", "sv04pu": 0.0, "sv04do": 0.0
        },
        "2": { "50p1p": 6.0, "50p2p": 8.0, "50p3p": 10.0, "50p4p": 12.0, "51p1p": 2.5, "51p1td": 1.0, "50g1p": 3.0, "50g2p": 5.0, "51g1p": 1.5, "51g1td": 1.0, "50n1p": 4.0, "50q1p": 2.0, "27p1p": 90.0, "27p2p": 80.0, "59p1p": 135.0, "59p2p": 145.0, "59q1p": 40.0, "81u1p": 57.5, "81o1p": 62.0, "81r1p": 2.0, "25ang": 20.0, "25vdiff": 10.0, "32p1p": -0.5, "49t": 85.0, "49wdgt": 115.0, "87lt": 100.0, "50paf": 1.5, "79shots": 1, "79rsld": 30, "79oi1": 2.5, "79oi2": 5.0, "79oi3": 10.0, "79oi4": 15.0, "79dtl": "50G1", "79dls": "50P1", "2hb1": 15.0, "5hb1": 35.0, "hif_en": "N", "sv03pu": 0.0, "sv04pu": 0.0, "t01_led": "50P1", "t01ledc": "R", "t01ledl": "Y", "t02_led": "51P1T", "t02ledc": "R", "t02ledl": "Y", "t03_led": "50G1", "t03ledc": "R", "t03ledl": "Y", "t04_led": "50Q1", "t04ledc": "A", "t04ledl": "Y", "t05_led": "81U1", "t05ledc": "A", "t05ledl": "Y", "t06_led": "50BF", "t06ledc": "R", "t06ledl": "Y", "selogic_trip": "51P1T OR 50P1", "selogic_out101": "TRIP", "lt01_set": "50P1", "lt01_rst": "TARGET_RESET", "lt02_set": "50G1", "lt02_rst": "TARGET_RESET", "lt03_set": "81U1", "lt03_rst": "TARGET_RESET", "lt04_set": "50BF", "lt04_rst": "TARGET_RESET", "sv01": "50P1", "sv01pu": 0.0, "sv01do": 0.0, "sv02": "27P1", "sv02pu": 0.0, "sv02do": 0.0, "sv03": "LB01", "sv03pu": 0.0, "sv03do": 0.0, "sv04": "50BF", "sv04pu": 0.0, "sv04do": 0.0 },
        "3": { "50p1p": 7.0, "50p2p": 8.0, "50p3p": 10.0, "50p4p": 12.0, "51p1p": 3.0, "51p1td": 1.0, "50g1p": 3.0, "50g2p": 5.0, "51g1p": 1.5, "51g1td": 1.0, "50n1p": 4.0, "50q1p": 2.0, "27p1p": 90.0, "27p2p": 80.0, "59p1p": 135.0, "59p2p": 145.0, "59q1p": 40.0, "81u1p": 57.5, "81o1p": 62.0, "81r1p": 2.0, "25ang": 20.0, "25vdiff": 10.0, "32p1p": -0.5, "49t": 85.0, "49wdgt": 115.0, "87lt": 100.0, "50paf": 1.5, "79shots": 1, "79rsld": 30, "79oi1": 2.5, "79oi2": 5.0, "79oi3": 10.0, "79oi4": 15.0, "79dtl": "50G1", "79dls": "50P1", "2hb1": 15.0, "5hb1": 35.0, "hif_en": "N", "sv03pu": 0.0, "sv04pu": 0.0, "t01_led": "50P1", "t01ledc": "R", "t01ledl": "Y", "t02_led": "51P1T", "t02ledc": "R", "t02ledl": "Y", "t03_led": "50G1", "t03ledc": "R", "t03ledl": "Y", "t04_led": "50Q1", "t04ledc": "A", "t04ledl": "Y", "t05_led": "81U1", "t05ledc": "A", "t05ledl": "Y", "t06_led": "50BF", "t06ledc": "R", "t06ledl": "Y", "selogic_trip": "51P1T OR 50P1", "selogic_out101": "TRIP", "lt01_set": "50P1", "lt01_rst": "TARGET_RESET", "lt02_set": "50G1", "lt02_rst": "TARGET_RESET", "lt03_set": "81U1", "lt03_rst": "TARGET_RESET", "lt04_set": "50BF", "lt04_rst": "TARGET_RESET", "sv01": "50P1", "sv01pu": 0.0, "sv01do": 0.0, "sv02": "27P1", "sv02pu": 0.0, "sv02do": 0.0, "sv03": "LB01", "sv03pu": 0.0, "sv03do": 0.0, "sv04": "50BF", "sv04pu": 0.0, "sv04do": 0.0 },
        "4": { "50p1p": 8.0, "50p2p": 8.0, "50p3p": 10.0, "50p4p": 12.0, "51p1p": 3.5, "51p1td": 1.0, "50g1p": 3.0, "50g2p": 5.0, "51g1p": 1.5, "51g1td": 1.0, "50n1p": 4.0, "50q1p": 2.0, "27p1p": 90.0, "27p2p": 80.0, "59p1p": 135.0, "59p2p": 145.0, "59q1p": 40.0, "81u1p": 57.5, "81o1p": 62.0, "81r1p": 2.0, "25ang": 20.0, "25vdiff": 10.0, "32p1p": -0.5, "49t": 85.0, "49wdgt": 115.0, "87lt": 100.0, "50paf": 1.5, "79shots": 1, "79rsld": 30, "79oi1": 2.5, "79oi2": 5.0, "79oi3": 10.0, "79oi4": 15.0, "79dtl": "50G1", "79dls": "50P1", "2hb1": 15.0, "5hb1": 35.0, "hif_en": "N", "sv03pu": 0.0, "sv04pu": 0.0, "t01_led": "50P1", "t01ledc": "R", "t01ledl": "Y", "t02_led": "51P1T", "t02ledc": "R", "t02ledl": "Y", "t03_led": "50G1", "t03ledc": "R", "t03ledl": "Y", "t04_led": "50Q1", "t04ledc": "A", "t04ledl": "Y", "t05_led": "81U1", "t05ledc": "A", "t05ledl": "Y", "t06_led": "50BF", "t06ledc": "R", "t06ledl": "Y", "selogic_trip": "51P1T OR 50P1", "selogic_out101": "TRIP", "lt01_set": "50P1", "lt01_rst": "TARGET_RESET", "lt02_set": "50G1", "lt02_rst": "TARGET_RESET", "lt03_set": "81U1", "lt03_rst": "TARGET_RESET", "lt04_set": "50BF", "lt04_rst": "TARGET_RESET", "sv01": "50P1", "sv01pu": 0.0, "sv01do": 0.0, "sv02": "27P1", "sv02pu": 0.0, "sv02do": 0.0, "sv03": "LB01", "sv03pu": 0.0, "sv03do": 0.0, "sv04": "50BF", "sv04pu": 0.0, "sv04do": 0.0 }
    },
    
    // Active Settings pointer
    settings: {},

    // Physical statuses
    recloserResetTimer: 0,
    
    // Active trip indicators
    targets: {
        enabled: true,
        trip: false,
        instOc: false,
        phaseOc: false,
        gndOc: false,
        negSeqOc: false,
        ouFreq: false,
        brkrFail: false
    },
    
    // Fault and trip trackers
    tripAccumulator51P: 0,
    tripAccumulator51G: 0,
    tripAccumulator51Q: 0,
    
    // LCD Menu State
    lcd: {
        mode: 'HOME',
        menuIndex: 0,
        subMenuIndex: 0,
        passwordInput: "",
        authorized: false,
        contrastScreen: false,
        contrastVal: 50
    },
    
    // Terminal emulator state
    term: {
        accessLevel: 0,
        waitingForPassword: false
    },
    
    // SER Events log
    events: []
};

// Menu lists
const MAIN_MENU_ITEMS = ["METER", "EVENTS", "TARGETS", "CONTROL", "SET/SHOW", "STATUS", "BREAKER", "QUIT"];
const CONTROL_MENU_ITEMS = ["OPEN BREAKER", "CLOSE BREAKER", "TEST OUTPUTS", "BACK"];

// Spanish translation dictionary
const TRANSLATIONS = {
    "SEL-751": "SEL-751",
    "FEEDER RELAY": "RELE DE ALIMENT.",
    "* RELAY TRIP *": "* RELE DISPARO *",
    "* LOP ALARM *": "* ALARMA LOP *",
    "METER DATA": "MEDICIONES",
    "LATEST EVENTS": "ULTIMOS EVENTOS",
    "ACTIVE TARGETS": "SEÑALIZACIONES",
    "ENTER PASSWORD:": "CONTRASEÑA:",
    "BREAKER CONTROL": "CONTROL DISYUNT.",
    "DEVICE STATUS": "ESTADO RELE",
    "CONTRAST ADJ": "AJUSTE CONTRASTE",
    "OPEN BREAKER": "ABRIR DISYUNTOR",
    "CLOSE BREAKER": "CERRAR DISYUNTOR",
    "TEST OUTPUTS": "PROBAR SALIDAS",
    "BACK": "VOLVER",
    "NO EVENTS FOUND": "SIN EVENTOS",
    "NO TARGETS ACTIVE": "SIN SEÑALES ACT.",
    "INVALID PASSWORD (DEFAULT: OTTER)": "CONTRASEÑA INV. (DEF: OTTER)",
    "Relay Tripped!": "¡Relé Disparado!",
    "Settings Saved": "Ajustes Guardados",
    "LOCAL": "LOCAL",
    "REMOTE": "REMOTO",
    "Home": "Inicio",
    "Bay Screens": "Diagrama Mímico",
    "Meter": "Medición",
    "Monitor": "Monitoreo",
    "Reports": "Reportes",
    "Control": "Control",
    "Settings": "Ajustes",
    "Device Info": "Info Dispositivo",
    "Access Level": "Nivel Acceso",
    "Rotating Display": "Rotación Pantalla",
    "Fundamental": "Fundamental",
    "RMS Values": "Valores RMS",
    "Thermal": "Térmico",
    "Demand": "Demanda",
    "Energy": "Energía",
    "Max/Min": "Max/Min",
    "Analog Inputs": "Entradas Analóg.",
    "Math Variables": "Variables Math",
    "Light Intensity": "Intensidad Luz",
    "Breaker Wear": "Desgaste Disyunt.",
    "Battery Monitor": "Monit. Batería",
    "RTD Status": "Estado RTD",
    "SER Log": "Registro SER",
    "Trip Summary": "Resumen Disparo",
    "Waveforms": "Oscilografía",
    "Breaker Cmd": "Mando Disyunt.",
    "Outputs Contact": "Salidas Contacto",
    "Local Switch Bits": "Interrupt. Locales",
    "Group Settings": "Ajustes Grupo",
    "Global Config": "Config Global",
    "Port Config": "Config Puertos",
    "Relay Status": "Estado Relé",
    "Arc Flash Info": "Info Arco Eléc.",
    "Trip Messages": "Mensajes Alerta",
    "Password:": "Contraseña:",
    "BOOTING SELF-TEST": "ARRANCANDO PRUEBA",
    "CALIBRATION: OK": "CALIBRACION: OK",
    "LOADING SETTINGS": "CARGANDO AJUSTES"
};

function t(enText) {
    if (state.language === "ES" && TRANSLATIONS[enText]) {
        return TRANSLATIONS[enText];
    }
    return enText;
}

// DOM ELEMENTS MAP
let dom = {};

// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    state.settings = state.settingsGroup[state.currentGroup];
    bindDOMElements();
    loadFromLocalStorage();
    addEvent("RELAY POWER ON", "OK");
    
    // Start live clock ticking
    state.timeTicker = setInterval(() => {
        let now = new Date();
        state.timeString = now.toTimeString().split(' ')[0];
    }, 1000);
    
    updateUI();
    setupEventListeners();
    drawOscillography();
    
    // Main loop running every 100ms
    setInterval(simulationLoop, 100);
    
    // Initial export textarea population
    updateSettingsExportText();
});

function bindDOMElements() {
    dom = {
        btnLcdMode: document.getElementById('btn-lcd-mode'),
        btnTouchMode: document.getElementById('btn-touch-mode'),
        btnLangEn: document.getElementById('btn-lang-en'),
        btnLangEs: document.getElementById('btn-lang-es'),
        btnViewPanel: document.getElementById('btn-view-panel'),
        btnViewControl: document.getElementById('btn-view-control'),
        mainLayout: document.querySelector('.main-layout'),
        
        lcdScreen: document.getElementById('lcd-screen'),
        touchScreen: document.getElementById('touch-screen'),
        lcdLine1: document.getElementById('lcd-line1'),
        lcdLine2: document.getElementById('lcd-line2'),
        touchTitle: document.getElementById('touch-title'),
        groupIndicator: document.getElementById('touch-group-indicator'),
        lrIndicator: document.getElementById('touch-lr-indicator'),
        accIndicator: document.getElementById('touch-acc-indicator'),
        diagIcon: document.getElementById('touch-diag-icon'),
        
        // Keypad Keys
        btnKeyEsc: document.getElementById('btn-key-esc'),
        btnKeyUp: document.getElementById('btn-key-up'),
        btnKeyLeft: document.getElementById('btn-key-left'),
        btnKeyEnt: document.getElementById('btn-key-ent'),
        btnKeyRight: document.getElementById('btn-key-right'),
        btnKeyDown: document.getElementById('btn-key-down'),
        
        // Bezel operator cards
        btnOpAux1: document.getElementById('btn-op-aux1'),
        ledAux1Top: document.getElementById('led-aux1-top'),
        ledAux1Bot: document.getElementById('led-aux1-bot'),
        btnOpAux2: document.getElementById('btn-op-aux2'),
        ledAux2Top: document.getElementById('led-aux2-top'),
        ledAux2Bot: document.getElementById('led-aux2-bot'),
        btnOpAux3: document.getElementById('btn-op-aux3'),
        ledAux3Top: document.getElementById('led-aux3-top'),
        ledAux3Bot: document.getElementById('led-aux3-bot'),
        btnOpAux4: document.getElementById('btn-op-aux4'),
        ledAux4Top: document.getElementById('led-aux4-top'),
        ledAux4Bot: document.getElementById('led-aux4-bot'),
        btnOpAux: document.getElementById('btn-op-aux'),
        ledAuxTop: document.getElementById('led-aux-top'),
        ledAuxBot: document.getElementById('led-aux-bot'),
        btnOpLock: document.getElementById('btn-op-lock'),
        ledLockTop: document.getElementById('led-lock-top'),
        ledLockBot: document.getElementById('led-lock-bot'),
        btnOpClose: document.getElementById('btn-op-close'),
        ledCloseTop: document.getElementById('led-close-top'),
        ledCloseBot: document.getElementById('led-close-bot'),
        btnOpTrip: document.getElementById('btn-op-trip'),
        ledTripTop: document.getElementById('led-trip-top'),
        ledTripBot: document.getElementById('led-trip-bot'),
        
        btnTargetReset: document.getElementById('btn-target-reset'),
        
        // Target LEDs
        ledEn: document.getElementById('led-en'),
        ledTrip: document.getElementById('led-trip'),
        ledT1: document.getElementById('led-t1'),
        ledT2: document.getElementById('led-t2'),
        ledT3: document.getElementById('led-t3'),
        ledT4: document.getElementById('led-t4'),
        ledT5: document.getElementById('led-t5'),
        ledT6: document.getElementById('led-t6'),
        
        // Injectors
        inputIa: document.getElementById('input-ia'),
        inputIb: document.getElementById('input-ib'),
        inputIc: document.getElementById('input-ic'),
        inputIg: document.getElementById('input-ig'),
        inputVa: document.getElementById('input-va'),
        inputVb: document.getElementById('input-vb'),
        inputVc: document.getElementById('input-vc'),
        inputVs: document.getElementById('input-vs'),
        inputFreq: document.getElementById('input-freq'),
        inputSyncAng: document.getElementById('input-sync-ang'),
        inputTempBrg: document.getElementById('input-temp-brg'),
        inputTempWdg: document.getElementById('input-temp-wdg'),
        inputDcBat: document.getElementById('input-dc-bat'),
        
        // Advanced Injectors
        inputCtr: document.getElementById('input-ctr'),
        inputCtrn: document.getElementById('input-ctrn'),
        inputPtr: document.getElementById('input-ptr'),
        inputPts: document.getElementById('input-pts'),
        inputConnVolt: document.getElementById('input-conn-volt'),
        inputPhRot: document.getElementById('input-ph-rot'),
        inputTempAmb: document.getElementById('input-temp-amb'),
        inputTempOth: document.getElementById('input-temp-oth'),
        inputRtdFault: document.getElementById('input-rtd-fault'),
        inputLrSwitch: document.getElementById('input-lr-switch'),
        
        valIa: document.getElementById('val-ia'),
        valIb: document.getElementById('val-ib'),
        valIc: document.getElementById('val-ic'),
        valIg: document.getElementById('val-ig'),
        valVa: document.getElementById('val-va'),
        valVb: document.getElementById('val-vb'),
        valVc: document.getElementById('val-vc'),
        valVs: document.getElementById('val-vs'),
        valFreq: document.getElementById('val-freq'),
        valSyncAng: document.getElementById('val-sync-ang'),
        valTempBrg: document.getElementById('val-temp-brg'),
        valTempWdg: document.getElementById('val-temp-wdg'),
        valDcBat: document.getElementById('val-dc-bat'),
        
        valCtr: document.getElementById('val-ctr'),
        valCtrn: document.getElementById('val-ctrn'),
        valPtr: document.getElementById('val-ptr'),
        valPts: document.getElementById('val-pts'),
        valTempAmb: document.getElementById('val-temp-amb'),
        valTempOth: document.getElementById('val-temp-oth'),
        
        chkAf1: document.getElementById('chk-af1'),
        chkAf2: document.getElementById('chk-af2'),
        chkAf3: document.getElementById('chk-af3'),
        chkAf4: document.getElementById('chk-af4'),
        
        // Mimic
        mimicIa: document.getElementById('mimic-ia'),
        mimicP: document.getElementById('mimic-p'),
        mimicV: document.getElementById('mimic-v'),
        mimicStatusText: document.getElementById('mimic-status-text'),
        breakerSymbol: document.getElementById('breaker-symbol'),
        
        // Touchscreen Pane
        touchContentPane: document.getElementById('touch-content-pane'),
        
        // Touchscreen Sidebar buttons
        btnTsHome: document.getElementById('btn-ts-home'),
        btnTsBack: document.getElementById('btn-ts-back'),
        btnTsUp: document.getElementById('btn-ts-up'),
        btnTsDown: document.getElementById('btn-ts-down'),
        btnTsTrigger: document.getElementById('btn-ts-trigger'),
        btnTsReset: document.getElementById('btn-ts-reset'),
        
        // Touchscreen dynamic metrics binds
        mFundIa: document.getElementById('m-fund-ia'),
        mFundIb: document.getElementById('m-fund-ib'),
        mFundIc: document.getElementById('m-fund-ic'),
        mFundIg: document.getElementById('m-fund-ig'),
        mFundI2: document.getElementById('m-fund-i2'),
        mFundVa: document.getElementById('m-fund-va'),
        mFundVb: document.getElementById('m-fund-vb'),
        mFundVc: document.getElementById('m-fund-vc'),
        mFundVs: document.getElementById('m-fund-vs'),
        mFundAng: document.getElementById('m-fund-ang'),
        
        mRmsIa: document.getElementById('m-rms-ia'),
        mRmsIb: document.getElementById('m-rms-ib'),
        mRmsIc: document.getElementById('m-rms-ic'),
        mRmsFreq: document.getElementById('m-rms-freq'),
        mRmsVa: document.getElementById('m-rms-va'),
        mRmsVb: document.getElementById('m-rms-vb'),
        mRmsVc: document.getElementById('m-rms-vc'),
        mRmsPf: document.getElementById('m-rms-pf'),
        
        mThermRtd1: document.getElementById('m-therm-rtd1'),
        mThermRtd1Stat: document.getElementById('m-therm-rtd1-stat'),
        mThermRtd2: document.getElementById('m-therm-rtd2'),
        mThermRtd2Stat: document.getElementById('m-therm-rtd2-stat'),
        mThermRtd3: document.getElementById('m-therm-rtd3'),
        mThermRtd3Stat: document.getElementById('m-therm-rtd3-stat'),
        mThermRtd4: document.getElementById('m-therm-rtd4'),
        mThermRtd4Stat: document.getElementById('m-therm-rtd4-stat'),
        mThermLine: document.getElementById('m-therm-line'),
        mThermLineStat: document.getElementById('m-therm-line-stat'),
        
        mDemIa: document.getElementById('m-dem-ia'),
        mDemIb: document.getElementById('m-dem-ib'),
        mDemIc: document.getElementById('m-dem-ic'),
        mDemIg: document.getElementById('m-dem-ig'),
        mDemPia: document.getElementById('m-dem-pia'),
        mDemPib: document.getElementById('m-dem-pib'),
        mDemPic: document.getElementById('m-dem-pic'),
        mDemPig: document.getElementById('m-dem-pig'),
        
        mNrgP: document.getElementById('m-nrg-p'),
        mNrgQ: document.getElementById('m-nrg-q'),
        mNrgMwh: document.getElementById('m-nrg-mwh'),
        mNrgMvarh: document.getElementById('m-nrg-mvarh'),
        mNrgPf: document.getElementById('m-nrg-pf'),
        
        mMmIamax: document.getElementById('m-mm-iamax'),
        mMmIamin: document.getElementById('m-mm-iamin'),
        mMmVamax: document.getElementById('m-mm-vamax'),
        mMmVamin: document.getElementById('m-mm-vamin'),
        mMmFmax: document.getElementById('m-mm-fmax'),
        mMmFmin: document.getElementById('m-mm-fmin'),
        
        mMathMv1: document.getElementById('m-math-mv1'),
        mMathMv2: document.getElementById('m-math-mv2'),
        mMathMv3: document.getElementById('m-math-mv3'),
        
        mLightAf1: document.getElementById('m-light-af1'),
        mLightAf2: document.getElementById('m-light-af2'),
        mLightAf3: document.getElementById('m-light-af3'),
        mLightAf4: document.getElementById('m-light-af4'),
        
        monBrkOps: document.getElementById('mon-brk-ops'),
        monBrkWear: document.getElementById('mon-brk-wear'),
        monBrkState: document.getElementById('mon-brk-state'),
        monBatV: document.getElementById('mon-bat-v'),
        monRtd1Cond: document.getElementById('mon-rtd1-cond'),
        monRtd2Cond: document.getElementById('mon-rtd2-cond'),
        monRtd3Cond: document.getElementById('mon-rtd3-cond'),
        monRtd4Cond: document.getElementById('mon-rtd4-cond'),
        
        tsEventsLogList: document.getElementById('ts-events-log-list'),
        repSumCause: document.getElementById('rep-sum-cause'),
        repSumTime: document.getElementById('rep-sum-time'),
        repSumPhase: document.getElementById('rep-sum-phase'),
        repSumCurr: document.getElementById('rep-sum-curr'),
        repSumLoc: document.getElementById('rep-sum-loc'),
        
        tsOut101State: document.getElementById('ts-out101-state'),
        tsOut102State: document.getElementById('ts-out102-state'),
        tsOut103State: document.getElementById('ts-out103-state'),
        
        tsSettingsGroupSelect: document.getElementById('ts-settings-group-select'),
        tsSet50p1p: document.getElementById('ts-set-50p1p'),
        tsSet51p1p: document.getElementById('ts-set-51p1p'),
        tsSet51p1td: document.getElementById('ts-set-51p1td'),
        tsSet50g1p: document.getElementById('ts-set-50g1p'),
        tsSet50q1p: document.getElementById('ts-set-50q1p'),
        tsSet27p1p: document.getElementById('ts-set-27p1p'),
        tsSet59p1p: document.getElementById('ts-set-59p1p'),
        tsSet81u1p: document.getElementById('ts-set-81u1p'),
        
        tsSetCtr: document.getElementById('ts-set-ctr'),
        tsSetCtrn: document.getElementById('ts-set-ctrn'),
        tsSetPtr: document.getElementById('ts-set-ptr'),
        tsSetPts: document.getElementById('ts-set-pts'),
        tsSetConn: document.getElementById('ts-set-conn'),
        tsSetRot: document.getElementById('ts-set-rot'),
        
        tsSetModbusId: document.getElementById('ts-set-modbus-id'),
        tsSetDnpAddr: document.getElementById('ts-set-dnp-addr'),
        tsSetBaud: document.getElementById('ts-set-baud'),
        
        tsStatusLang: document.getElementById('ts-status-lang'),
        tsAf1Light: document.getElementById('ts-af1-light'),
        tsAf2Light: document.getElementById('ts-af2-light'),
        tsAf3Light: document.getElementById('ts-af3-light'),
        tsAf4Light: document.getElementById('ts-af4-light'),
        
        tsWarningList: document.getElementById('ts-warning-list'),
        tsAccessLbl: document.getElementById('ts-access-lbl'),
        tsPwdInput: document.getElementById('ts-pwd-input'),
        btnTsLoginSubmit: document.getElementById('btn-ts-login-submit'),
        btnTsLogout: document.getElementById('btn-ts-logout'),
        
        btnTsSaveActive: document.getElementById('btn-ts-save-active'),
        btnTsSaveGlobal: document.getElementById('btn-ts-save-global'),
        btnTsSavePort: document.getElementById('btn-ts-save-port'),
        btnTsBreakerOpen: document.getElementById('btn-ts-breaker-open'),
        btnTsBreakerClose: document.getElementById('btn-ts-breaker-close'),
        
        // Control room injector preset triggers
        presetNormal: document.getElementById('preset-normal'),
        presetUnbalance: document.getElementById('preset-unbalance'),
        presetAg: document.getElementById('preset-ag'),
        presetBc: document.getElementById('preset-bc'),
        preset3p: document.getElementById('preset-3p'),
        presetArc: document.getElementById('preset-arc'),
        presetFreqUnder: document.getElementById('preset-freq-under'),
        presetVoltOver: document.getElementById('preset-volt-over'),
        
        // Injector options
        btnToggleBf: document.getElementById('btn-toggle-bf'),
        btnToggleLop: document.getElementById('btn-toggle-lop'),
        btnClearSer: document.getElementById('btn-clear-ser'),
        
        // Tab buttons control room
        btnTabInjector: document.getElementById('btn-tab-injector'),
        btnTabTerminal: document.getElementById('btn-tab-terminal'),
        btnTabQuickset: document.getElementById('btn-tab-quickset'),
        btnTabAcselerator: document.getElementById('btn-tab-acselerator'),
        btnTabTestset: document.getElementById('btn-tab-testset'),
        
        tabContentInjector: document.getElementById('tab-content-injector'),
        tabContentTerminal: document.getElementById('tab-content-terminal'),
        tabContentQuickset: document.getElementById('tab-content-quickset'),
        tabContentAcselerator: document.getElementById('tab-content-acselerator'),
        tabContentTestset: document.getElementById('tab-content-testset'),
        
        terminalCmdInput: document.getElementById('terminal-cmd-input'),
        terminalHistory: document.getElementById('terminal-history'),
        
        // QuickSet settings form binds
        groupSelect: document.getElementById('settings-group-select'),
        set50p1p: document.getElementById('set-50p1p'),
        set50p2p: document.getElementById('set-50p2p'),
        set50p3p: document.getElementById('set-50p3p'),
        set50p4p: document.getElementById('set-50p4p'),
        set51p1p: document.getElementById('set-51p1p'),
        set51p1td: document.getElementById('set-51p1td'),
        set50g1p: document.getElementById('set-50g1p'),
        set50g2p: document.getElementById('set-50g2p'),
        set51g1p: document.getElementById('set-51g1p'),
        set51g1td: document.getElementById('set-51g1td'),
        set50n1p: document.getElementById('set-50n1p'),
        set50q1p: document.getElementById('set-50q1p'),
        set27p1p: document.getElementById('set-27p1p'),
        set27p2p: document.getElementById('set-27p2p'),
        set59p1p: document.getElementById('set-59p1p'),
        set59p2p: document.getElementById('set-59p2p'),
        set59q1p: document.getElementById('set-59q1p'),
        set81u1p: document.getElementById('set-81u1p'),
        set81o1p: document.getElementById('set-81o1p'),
        set81r1p: document.getElementById('set-81r1p'),
        set25ang: document.getElementById('set-25ang'),
        set25vdiff: document.getElementById('set-25vdiff'),
        set32p1p: document.getElementById('set-32p1p'),
        set49t: document.getElementById('set-49t'),
        set49wdgt: document.getElementById('set-49wdgt'),
        set87lt: document.getElementById('set-87lt'),
        set50paf: document.getElementById('set-50paf'),
        set79shots: document.getElementById('set-79shots'),
        set79rst: document.getElementById('set-79rst'),
        setLogicTrip: document.getElementById('set-selogic-trip'),
        setLogicOut101: document.getElementById('set-selogic-out101'),
        btnSaveSettings: document.getElementById('btn-save-settings'),
        btnResetSettings: document.getElementById('btn-reset-settings'),
        
        // AcSELerator Connect fields
        acseleratorExportArea: document.getElementById('acselerator-export-area'),
        acseleratorImportArea: document.getElementById('acselerator-import-area'),
        btnAcseleratorCopy: document.getElementById('btn-acselerator-copy'),
        btnAcseleratorUpload: document.getElementById('btn-acselerator-upload'),
        
        // Virtual Test Set fields
        testsetSelect: document.getElementById('testset-select'),
        btnTestsetRun: document.getElementById('btn-testset-run'),
        btnTestsetStop: document.getElementById('btn-testset-stop'),
        testsetState: document.getElementById('testset-state'),
        testsetProgressText: document.getElementById('testset-progress-text'),
        testsetProgressBar: document.getElementById('testset-progress-bar'),
        testsetLog: document.getElementById('testset-log'),
        testsetReportTableContainer: document.getElementById('testset-report-table-container'),
        
        // Power Cycle & Polarity Mismatch
        btnPowerCycle: document.getElementById('btn-power-cycle'),
        inputCtPolarityMismatch: document.getElementById('input-ct-polarity-mismatch'),
        
        // New features DOM binds
        btnAudioOn: document.getElementById('btn-audio-on'),
        btnAudioOff: document.getElementById('btn-audio-off'),
        btnMockRamFail: document.getElementById('btn-mock-ram-fail'),
        btnMockAdFail: document.getElementById('btn-mock-ad-fail'),
        btnExportComtrade: document.getElementById('btn-export-comtrade'),
        
        setLedT1: document.getElementById('set-led-t1'),
        setLedT2: document.getElementById('set-led-t2'),
        setLedT3: document.getElementById('set-led-t3'),
        setLedT4: document.getElementById('set-led-t4'),
        setLedT5: document.getElementById('set-led-t5'),
        setLedT6: document.getElementById('set-led-t6'),
        
        btnTabModbus: document.getElementById('btn-tab-modbus'),
        tabContentModbus: document.getElementById('tab-content-modbus'),
        
        btnTabPractice: document.getElementById('btn-tab-practice'),
        tabContentPractice: document.getElementById('tab-content-practice'),
        practiceSelect: document.getElementById('practice-select'),
        practiceScoreboard: document.getElementById('practice-scoreboard'),
        practiceTitle: document.getElementById('practice-title'),
        practiceDesc: document.getElementById('practice-desc'),
        practiceKey: document.getElementById('practice-key'),
        practiceCurrent: document.getElementById('practice-current'),
        practiceTarget: document.getElementById('practice-target'),
        btnPracticeApply: document.getElementById('btn-practice-apply'),
        btnPracticeCheck: document.getElementById('btn-practice-check'),
        btnPracticeResetGlobal: document.getElementById('btn-practice-reset-global'),
        practiceResult: document.getElementById('practice-result'),
        
        btnGlobalResetHeader: document.getElementById('btn-global-reset-header'),
        btnHelpHeader: document.getElementById('btn-help-header'),
        btnCloseHelp: document.getElementById('btn-close-help'),
        helpModal: document.getElementById('help-modal'),
        
        btnGuideToggle: document.getElementById('btn-guide-toggle'),
        infoGuideModal: document.getElementById('info-guide-modal'),
        infoGuideTitle: document.getElementById('info-guide-title'),
        infoGuideBody: document.getElementById('info-guide-body-content'),
        btnInfoGuideAction: document.getElementById('btn-info-guide-action'),
        btnInfoGuideClose: document.getElementById('btn-info-guide-close'),
        btnCloseInfoGuide: document.getElementById('btn-close-info-guide'),

        
        practiceHud: document.getElementById('practice-hud'),
        btnToggleHud: document.getElementById('btn-toggle-hud'),
        hudHeader: document.getElementById('practice-hud-header'),
        hudStatusDot: document.getElementById('hud-status-dot'),
        hudTitle: document.getElementById('hud-title'),
        hudDesc: document.getElementById('hud-desc'),
        hudClue: document.getElementById('hud-clue'),
        hudKey: document.getElementById('hud-key'),
        hudCurrent: document.getElementById('hud-current'),
        hudTarget: document.getElementById('hud-target'),
        btnHudApply: document.getElementById('btn-hud-apply'),
        btnHudCheck: document.getElementById('btn-hud-check'),
        
        resultModal: document.getElementById('challenge-result-modal'),
        btnChallengeResultOk: document.getElementById('btn-challenge-result-ok'),
        btnCloseResult: document.getElementById('btn-close-result'),
        challengeResultTitle: document.getElementById('challenge-result-title'),
        challengeResultIcon: document.getElementById('challenge-result-icon'),
        challengeResultStatusText: document.getElementById('challenge-result-status-text'),
        challengeResultDesc: document.getElementById('challenge-result-desc'),
        challengeResultScore: document.getElementById('challenge-result-score'),
        
        resetConfirmModal: document.getElementById('reset-confirm-modal'),
        btnCloseResetConfirm: document.getElementById('btn-close-reset-confirm'),
        btnResetConfirmCancel: document.getElementById('btn-reset-confirm-cancel'),
        btnResetConfirmYes: document.getElementById('btn-reset-confirm-yes'),
        
        presetCustom: document.getElementById('preset-custom'),
        btnSaveCustomPreset: document.getElementById('btn-save-custom-preset'),
        
        certificateModal: document.getElementById('certificate-modal'),
        btnCloseCert: document.getElementById('btn-close-cert'),
        btnCertOk: document.getElementById('btn-cert-ok'),
        
        inputHarmonic3: document.getElementById('input-harmonic3'),
        inputHarmonic5: document.getElementById('input-harmonic5'),
        valHarmonic3: document.getElementById('val-harmonic3'),
        valHarmonic5: document.getElementById('val-harmonic5'),
        
        oscCanvas: document.getElementById('osc-canvas'),
        toast: document.getElementById('toast')
    };
}

function addEvent(description, stateStr = "INFO") {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + "." + Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const event = { timestamp, description, state: stateStr };
    state.events.unshift(event);
    if (state.events.length > 50) state.events.pop();
    updateEventsTab();
    localStorage.setItem('sel_events_static', JSON.stringify(state.events));
}

function loadFromLocalStorage() {
    const localSet = localStorage.getItem('sel_settings_static');
    if (localSet) {
        state.settingsGroup = JSON.parse(localSet);
        state.settings = state.settingsGroup[state.currentGroup];
    }
    const localEvt = localStorage.getItem('sel_events_static');
    if (localEvt) {
        state.events = JSON.parse(localEvt);
        updateEventsTab();
    }
    const localOps = localStorage.getItem('sel_brkr_ops');
    if (localOps) state.breakerOps = parseInt(localOps);
    const localWear = localStorage.getItem('sel_brkr_wear');
    if (localWear) state.breakerWear = parseFloat(localWear);
    
    const localLang = localStorage.getItem('sel_language');
    if (localLang) {
        state.language = localLang;
        toggleLanguageButtons();
    }
    
    fillSettingsInputs();
}

function toggleLanguageButtons() {
    if (state.language === "ES") {
        dom.btnLangEs.classList.add('active');
        dom.btnLangEn.classList.remove('active');
    } else {
        dom.btnLangEn.classList.add('active');
        dom.btnLangEs.classList.remove('active');
    }
}

function saveToLocalStorage() {
    state.settingsGroup[state.currentGroup] = {
        "50p1p": parseFloat(dom.set50p1p.value),
        "50p2p": parseFloat(dom.set50p2p.value),
        "50p3p": parseFloat(dom.set50p3p.value),
        "50p4p": parseFloat(dom.set50p4p.value),
        "51p1p": parseFloat(dom.set51p1p.value),
        "51p1td": parseFloat(dom.set51p1td.value),
        "50g1p": parseFloat(dom.set50g1p.value),
        "50g2p": parseFloat(dom.set50g2p.value),
        "51g1p": parseFloat(dom.set51g1p.value),
        "51g1td": parseFloat(dom.set51g1td.value),
        "50n1p": parseFloat(dom.set50n1p.value),
        "50q1p": parseFloat(dom.set50q1p.value),
        "27p1p": parseFloat(dom.set27p1p.value),
        "27p2p": parseFloat(dom.set27p2p.value),
        "59p1p": parseFloat(dom.set59p1p.value),
        "59p2p": parseFloat(dom.set59p2p.value),
        "59q1p": parseFloat(dom.set59q1p.value),
        "81u1p": parseFloat(dom.set81u1p.value),
        "81o1p": parseFloat(dom.set81o1p.value),
        "81r1p": parseFloat(dom.set81r1p.value),
        "25ang": parseFloat(dom.set25ang.value),
        "25vdiff": parseFloat(dom.set25vdiff.value),
        "32p1p": parseFloat(dom.set32p1p.value),
        "49t": parseFloat(dom.set49t.value),
        "49wdgt": parseFloat(dom.set49wdgt.value),
        "87lt": parseFloat(dom.set87lt.value),
        "50paf": parseFloat(dom.set50paf.value),
        "79shots": parseInt(dom.set79shots.value),
        "79rst": parseInt(dom.set79rst.value),
        "selogic_trip": dom.setLogicTrip.value,
        "selogic_out101": dom.setLogicOut101.value,
        "t01_led": dom.setLedT1.value,
        "t02_led": dom.setLedT2.value,
        "t03_led": dom.setLedT3.value,
        "t04_led": dom.setLedT4.value,
        "t05_led": dom.setLedT5.value,
        "t06_led": dom.setLedT6.value,
        
        // Preserve latent equations
        "lt01_set": state.settings["lt01_set"] || "50P1",
        "lt01_rst": state.settings["lt01_rst"] || "TARGET_RESET",
        "lt02_set": state.settings["lt02_set"] || "50G1",
        "lt02_rst": state.settings["lt02_rst"] || "TARGET_RESET",
        "lt03_set": state.settings["lt03_set"] || "81U1",
        "lt03_rst": state.settings["lt03_rst"] || "TARGET_RESET",
        "lt04_set": state.settings["lt04_set"] || "50BF",
        "lt04_rst": state.settings["lt04_rst"] || "TARGET_RESET",
        "sv01": state.settings["sv01"] || "50P1 AND 50G1",
        "sv01pu": state.settings["sv01pu"] || 0.0,
        "sv01do": state.settings["sv01do"] || 0.0,
        "sv02": state.settings["sv02"] || "27P1 OR 59P1",
        "sv02pu": state.settings["sv02pu"] || 0.0,
        "sv02do": state.settings["sv02do"] || 0.0,
        "sv03": state.settings["sv03"] || "LB01 AND NOT LT01",
        "sv03pu": state.settings["sv03pu"] || 0.0,
        "sv03do": state.settings["sv03do"] || 0.0,
        "sv04": state.settings["sv04"] || "50BF AND 50P1",
        "sv04pu": state.settings["sv04pu"] || 0.0,
        "sv04do": state.settings["sv04do"] || 0.0
    };
    state.settings = state.settingsGroup[state.currentGroup];
    localStorage.setItem('sel_settings_static', JSON.stringify(state.settingsGroup));
    addEvent(`SETTINGS PROFILE GROUP ${state.currentGroup} SAVED`, "OK");
    showToast(t("Settings Saved"), "INFO");
    updateSettingsExportText();
    updateUI();
}

function fillSettingsInputs() {
    const s = state.settings;
    
    // QuickSet fields
    dom.set50p1p.value = s["50p1p"] || 5.0;
    dom.set50p2p.value = s["50p2p"] || 8.0;
    dom.set50p3p.value = s["50p3p"] || 10.0;
    dom.set50p4p.value = s["50p4p"] || 12.0;
    dom.set51p1p.value = s["51p1p"] || 2.0;
    dom.set51p1td.value = s["51p1td"] || 1.0;
    dom.set50g1p.value = s["50g1p"] || 3.0;
    dom.set50g2p.value = s["50g2p"] || 5.0;
    dom.set51g1p.value = s["51g1p"] || 1.5;
    dom.set51g1td.value = s["51g1td"] || 1.0;
    dom.set50n1p.value = s["50n1p"] || 4.0;
    dom.set50q1p.value = s["50q1p"] || 2.0;
    dom.set27p1p.value = s["27p1p"] || 90.0;
    dom.set27p2p.value = s["27p2p"] || 80.0;
    dom.set59p1p.value = s["59p1p"] || 135.0;
    dom.set59p2p.value = s["59p2p"] || 145.0;
    dom.set59q1p.value = s["59q1p"] || 40.0;
    dom.set81u1p.value = s["81u1p"] || 57.5;
    dom.set81o1p.value = s["81o1p"] || 62.0;
    dom.set81r1p.value = s["81r1p"] || 2.0;
    dom.set25ang.value = s["25ang"] || 20.0;
    dom.set25vdiff.value = s["25vdiff"] || 10.0;
    dom.set32p1p.value = s["32p1p"] || -0.5;
    dom.set49t.value = s["49t"] || 85.0;
    dom.set49wdgt.value = s["49wdgt"] || 115.0;
    dom.set87lt.value = s["87lt"] || 100.0;
    dom.set50paf.value = s["50paf"] || 1.5;
    dom.set79shots.value = s["79shots"] || 1;
    dom.set79rst.value = s["79rst"] || 30;
    dom.setLogicTrip.value = s["selogic_trip"] || "51P1T OR 50P1 OR 50G1 OR 50Q1 OR 50PAF OR 49T";
    dom.setLogicOut101.value = s["selogic_out101"] || "TRIP";
    dom.setLedT1.value = s["t01_led"] || "51P1";
    dom.setLedT2.value = s["t02_led"] || "50P1";
    dom.setLedT3.value = s["t03_led"] || "50G1";
    dom.setLedT4.value = s["t04_led"] || "TRIP";
    dom.setLedT5.value = s["t05_led"] || "52A";
    dom.setLedT6.value = s["t06_led"] || "25";
    
    // Touchscreen settings fields
    if (dom.tsSet50p1p) {
        dom.tsSet50p1p.value = s["50p1p"] || 5.0;
        dom.tsSet51p1p.value = s["51p1p"] || 2.0;
        dom.tsSet51p1td.value = s["51p1td"] || 1.0;
        dom.tsSet50g1p.value = s["50g1p"] || 3.0;
        dom.tsSet50q1p.value = s["50q1p"] || 2.0;
        dom.tsSet27p1p.value = s["27p1p"] || 90.0;
        dom.tsSet59p1p.value = s["59p1p"] || 135.0;
        dom.tsSet81u1p.value = s["81u1p"] || 57.5;
    }
}

// ----------------------------------------------------
// DYNAMIC SELOGIC PARSER ENGINE (postfix conversion & evaluation)
// ----------------------------------------------------
function evaluateSELogic(exprString, vars) {
    if (!exprString) return false;
    let s = exprString.replace(/\s+/g, ' ').trim();
    if (s === "") return false;
    
    // Tokenize
    let tokens = [];
    let currentToken = "";
    for (let i = 0; i < s.length; i++) {
        let c = s[i];
        if (c === '(' || c === ')') {
            if (currentToken.trim() !== "") {
                tokens.push(currentToken.trim());
                currentToken = "";
            }
            tokens.push(c);
        } else if (c === ' ') {
            if (currentToken.trim() !== "") {
                tokens.push(currentToken.trim());
                currentToken = "";
            }
        } else {
            currentToken += c;
        }
    }
    if (currentToken.trim() !== "") {
        tokens.push(currentToken.trim());
    }
    
    // Convert infix to postfix (Shunting-yard algorithm)
    let postfix = [];
    let stack = [];
    let precedence = { "NOT": 3, "AND": 2, "OR": 1 };
    
    for (let token of tokens) {
        let upperToken = token.toUpperCase();
        if (upperToken === "AND" || upperToken === "OR" || upperToken === "NOT") {
            while (stack.length > 0 && stack[stack.length - 1] !== '(' && precedence[stack[stack.length - 1]] >= precedence[upperToken]) {
                postfix.push(stack.pop());
            }
            stack.push(upperToken);
        } else if (token === '(') {
            stack.push(token);
        } else if (token === ')') {
            while (stack.length > 0 && stack[stack.length - 1] !== '(') {
                postfix.push(stack.pop());
            }
            stack.pop(); // Pop '('
        } else {
            postfix.push(token);
        }
    }
    while (stack.length > 0) {
        postfix.push(stack.pop());
    }
    
    // Evaluate postfix
    let evalStack = [];
    for (let token of postfix) {
        if (token === "AND") {
            let b = evalStack.pop();
            let a = evalStack.pop();
            evalStack.push(a && b);
        } else if (token === "OR") {
            let b = evalStack.pop();
            let a = evalStack.pop();
            evalStack.push(a || b);
        } else if (token === "NOT") {
            let a = evalStack.pop();
            evalStack.push(!a);
        } else {
            let val = false;
            let upperToken = token.toUpperCase();
            if (upperToken === "TRUE") val = true;
            else if (upperToken === "FALSE") val = false;
            else if (vars[upperToken] !== undefined) {
                val = !!vars[upperToken];
            } else if (vars[token] !== undefined) {
                val = !!vars[token];
            }
            evalStack.push(val);
        }
    }
    return evalStack.length > 0 ? !!evalStack[0] : false;
}

// ----------------------------------------------------
// POWER CYCLE / RELAY BOOT ENGINE
// ----------------------------------------------------
function bootRelay() {
    if (state.isBooting) return;
    
    state.isBooting = true;
    state.bootProgress = 0;
    
    // De-energize targets during reboot
    state.targets.enabled = false;
    state.targets.trip = false;
    updateUI();
    
    addEvent("POWER CYCLE SEQUENCE INITIATED", "WARNING");
    logTest("[SYSTEM] Initiating power-cycle reboot...");
    
    // Render Boot Screen contents on LCD lines
    dom.lcdLine1.innerText = "SEL-751 RELAY".padEnd(16, " ");
    dom.lcdLine2.innerText = "BOOTING SELF-TEST".padEnd(16, " ");
    
    // Boot sequence intervals
    let bootStep = 0;
    state.bootTimer = setInterval(() => {
        bootStep++;
        
        // Blink EN and TRIP LEDs alternately
        dom.ledEn.classList.toggle('active', bootStep % 2 === 0);
        dom.ledTrip.classList.toggle('active', bootStep % 2 !== 0);
        
        if (bootStep === 10) {
            dom.lcdLine1.innerText = "COMM MODULE: OK".padEnd(16, " ");
            dom.lcdLine2.innerText = "CT/VT BOARD: OK".padEnd(16, " ");
        } else if (bootStep === 20) {
            dom.lcdLine1.innerText = "CALIBRATION: OK".padEnd(16, " ");
            dom.lcdLine2.innerText = "FIRMWARE V4.2.1".padEnd(16, " ");
        } else if (bootStep === 30) {
            dom.lcdLine1.innerText = t("LOADING SETTINGS").padEnd(16, " ");
            dom.lcdLine2.innerText = `GROUP ${state.currentGroup} ACTIVE`.padEnd(16, " ");
        } else if (bootStep >= 40) {
            clearInterval(state.bootTimer);
            state.isBooting = false;
            state.targets.enabled = true;
            addEvent("RELAY SYSTEM BOOT COMPLETED", "OK");
            logTest("[SYSTEM] Boot sequence successfully completed. Diagnostics healthy.");
            updateUI();
        }
    }, 100);
}

// ----------------------------------------------------
// REAL-TIME PROTECTION LOGIC LOOP
// ----------------------------------------------------
function simulationLoop() {
    if (state.diagnosticFailure) {
        state.targets.enabled = false;
        const flash = (Math.floor(Date.now() / 250) % 2 === 0);
        setAllLEDs(flash);
        updateLcdLines();
        return;
    }
    if (state.isBooting) return;
    if (!state.targets.enabled) return;
    
    // Closed-loop physics ground fault trigger
    if (state.breakerClosed && state.disconnectorClosed && state.groundSwitchClosed) {
        state.currents.ia = 12.0;
        state.currents.ig = 8.0;
        state.voltages.va = 35.0;
        dom.inputIa.value = 12.0;
        dom.inputIg.value = 8.0;
        dom.inputVa.value = 35.0;
    }
    
    // Check CT polarity mismatch
    let phA_multiplier = 1.0;
    if (state.ctPolarityMismatch) {
        phA_multiplier = -1.0;
    }
    
    // Secondary scaled quantities
    const maxI = Math.max(Math.abs(state.currents.ia * phA_multiplier), state.currents.ib, state.currents.ic);
    const minV = Math.min(state.voltages.va, state.voltages.vb, state.voltages.vc);
    const maxV = Math.max(state.voltages.va, state.voltages.vb, state.voltages.vc);
    
    // Live zero sequence calculation: I0 = (Ia + Ib + Ic) / 3
    // Under CT mismatch, Ia is reversed, which creates a huge residual current!
    const real_ia = state.currents.ia * phA_multiplier;
    const residual_real = real_ia + state.currents.ib * Math.cos(240 * Math.PI / 180) + state.currents.ic * Math.cos(120 * Math.PI / 180);
    const residual_imag = state.currents.ib * Math.sin(240 * Math.PI / 180) + state.currents.ic * Math.sin(120 * Math.PI / 180);
    const calculated_ig = Math.sqrt(residual_real * residual_real + residual_imag * residual_imag);
    state.currents.ig = state.ctPolarityMismatch ? calculated_ig : parseFloat(dom.inputIg.value);
    
    // Zero-Sequence and Negative-Sequence calculations
    calculateNegativeSequence();

    // 1. Winding Temperature Euler Integration (Feature 14)
    const maxI_sq = maxI * maxI;
    const ambient = state.rtd.ambient || 25.0;
    state.rtd.winding = state.rtd.winding + 0.1 * ((maxI_sq * 15.0) - (state.rtd.winding - ambient));
    state.rtd.winding = Math.min(140.0, Math.max(ambient, state.rtd.winding));
    if (dom.inputTempWdg) {
        dom.inputTempWdg.value = state.rtd.winding.toFixed(1);
        dom.valTempWdg.innerText = state.rtd.winding.toFixed(1);
    }

    // 2. Syncscope needle rotation & slip calculation (Feature 3)
    const slip = state.frequency - 60.0;
    state.syncscopeAngle = (state.syncscopeAngle + slip * 360 * 0.1) % 360;
    const needle = document.getElementById('syncscope-needle');
    if (needle) {
        needle.setAttribute('transform', `rotate(${state.syncscopeAngle})`);
    }
    const vdiff = Math.abs(state.voltages.va - state.voltages.vs);
    const angdiff = Math.abs(state.syncAngle);
    const syncOk = vdiff <= (state.settings["25vdiff"] || 10) && angdiff <= (state.settings["25ang"] || 20);
    const syncStatus = document.getElementById('sync-status');
    if (syncStatus) {
        syncStatus.innerText = syncOk ? "SYNC OK" : "OUT OF SYNC";
        syncStatus.className = syncOk ? "status-ok" : "status-warning";
    }
    const syncVdiff = document.getElementById('sync-vdiff');
    if (syncVdiff) syncVdiff.innerText = vdiff.toFixed(1);
    const syncAngdiff = document.getElementById('sync-angdiff');
    if (syncAngdiff) syncAngdiff.innerText = angdiff.toFixed(1);
    const syncSlip = document.getElementById('sync-slip');
    if (syncSlip) syncSlip.innerText = Math.abs(slip).toFixed(2);

    // 3. SCADA Telemetry Registry Server Polls (Modbus & DNP3)
    state.modbusPollCount++;
    if (state.modbusPollCount % 15 === 0) {
        const logPane = document.getElementById('modbus-log-pane');
        if (logPane) {
            const timestamp = new Date().toTimeString().split(' ')[0];
            logPane.innerHTML += `<br>[${timestamp}] SCADA Master Polled registers 30001-30008, 40001-40004. Status: OK.`;
            logPane.scrollTop = logPane.scrollHeight;
        }
        const m30001 = document.getElementById('modbus-30001'); if (m30001) m30001.innerText = (state.currents.ia * (state.breakerClosed ? 1 : 0)).toFixed(2);
        const m30002 = document.getElementById('modbus-30002'); if (m30002) m30002.innerText = (state.currents.ib * (state.breakerClosed ? 1 : 0)).toFixed(2);
        const m30003 = document.getElementById('modbus-30003'); if (m30003) m30003.innerText = (state.currents.ic * (state.breakerClosed ? 1 : 0)).toFixed(2);
        const m30005 = document.getElementById('modbus-30005'); if (m30005) m30005.innerText = (state.voltages.va).toFixed(2);
        const m30008 = document.getElementById('modbus-30008'); if (m30008) m30008.innerText = (state.rtd.winding).toFixed(1);
        const m40003 = document.getElementById('modbus-40003'); if (m40003) m40003.innerText = state.breakerClosed ? "1" : "0";

        // DNP3 Ticks
        const dnpLogPane = document.getElementById('dnp3-log-pane');
        if (dnpLogPane) {
            const timestamp = new Date().toTimeString().split(' ')[0];
            dnpLogPane.innerHTML += `<br>[${timestamp}] DNP3 Master Polled Object 30 (AI 0-3), Obj 1 (BI 0-1). Status: OK.`;
            dnpLogPane.scrollTop = dnpLogPane.scrollHeight;
        }
        const dnpAi0 = document.getElementById('dnp3-ai0'); if (dnpAi0) dnpAi0.innerText = (state.currents.ia * (state.breakerClosed ? 1 : 0)).toFixed(2);
        const dnpAi1 = document.getElementById('dnp3-ai1'); if (dnpAi1) dnpAi1.innerText = (state.currents.ib * (state.breakerClosed ? 1 : 0)).toFixed(2);
        const dnpAi2 = document.getElementById('dnp3-ai2'); if (dnpAi2) dnpAi2.innerText = (state.currents.ic * (state.breakerClosed ? 1 : 0)).toFixed(2);
        const dnpAi3 = document.getElementById('dnp3-ai3'); if (dnpAi3) dnpAi3.innerText = (state.frequency).toFixed(2);
        const dnpBi0 = document.getElementById('dnp3-bi0'); if (dnpBi0) dnpBi0.innerText = state.breakerClosed ? "1" : "0";
        const dnpBi1 = document.getElementById('dnp3-bi1'); if (dnpBi1) dnpBi1.innerText = state.targets.trip ? "1" : "0";
    }

    // 4. Winding Temperature Euler Curve Accumulation
    if (!state.rtd.tempHistory) state.rtd.tempHistory = [];
    state.rtd.tempHistory.push(state.rtd.winding);
    if (state.rtd.tempHistory.length > 60) state.rtd.tempHistory.shift();
    drawThermalTrend();

    // 5. Flowing Waveform Phase Offset Animations
    state.waveAnimateOffset = (state.waveAnimateOffset + 0.15) % (2 * Math.PI);
    drawOscillography();

    if (dom.btnTabPractice && dom.btnTabPractice.classList.contains('active')) {
        updatePracticePanel();
    }
    
    // Battery Warnings (BATP)
    if (state.dcBattery < 110.0) {
        state.warningState = "Battery Low";
    } else if (state.warningState === "Battery Low") {
        state.warningState = null;
    }
    if (state.batteryRipple > 0.5) {
        state.warningState = "Battery Ripple High";
    }
    if (state.rtd.faultStatus === "OPEN") {
        state.warningState = "RTD Open Fault";
    } else if (state.rtd.faultStatus === "SHORT") {
        state.warningState = "RTD Short Fault";
    }
    if (state.ctPolarityMismatch) {
        state.warningState = "CT Polarity Mism";
    }
    
    // Arc Flash Light AND current supervision (50PAF)
    const lightSensed = state.arcLightSensors.af1 || state.arcLightSensors.af2 || state.arcLightSensors.af3 || state.arcLightSensors.af4;
    const arcFlashTrip = lightSensed && (maxI >= (state.settings["50paf"] || 1.5));
    
    // Frequency Rate-of-Change (81R)
    let dfdtTrip = false;
    const slipFreq = Math.abs(state.frequency - 60.0);
    if (slipFreq > 0.05) {
        if (slipFreq > (state.settings["81r1p"] || 2.0) * 0.1) {
            dfdtTrip = true;
        }
    }
    
    // Directional Reverse Power Flow (32)
    const activePower = (real_ia + state.currents.ib + state.currents.ic) * state.voltages.va * 0.95 / 1000;
    const reversePowerTrip = activePower < (state.settings["32p1p"] || -0.5);
    
    // Primary logic element outputs
    let elements = {
        "50P1": maxI >= state.settings["50p1p"],
        "50P2": maxI >= (state.settings["50p2p"] || 8.0),
        "50P3": maxI >= (state.settings["50p3p"] || 10.0),
        "50P4": maxI >= (state.settings["50p4p"] || 12.0),
        "50G1": state.currents.ig >= state.settings["50g1p"],
        "50G2": state.currents.ig >= (state.settings["50g2p"] || 5.0),
        "50N1": state.currents.ig >= (state.settings["50n1p"] || 4.0),
        "50Q1": state.currents.i2 >= (state.settings["50q1p"] || 2.0),
        "50PAF": arcFlashTrip,
        "27P1": minV <= state.settings["27p1p"] && !state.lossOfPotential,
        "27P2": minV <= (state.settings["27p2p"] || 80.0) && !state.lossOfPotential,
        "59P1": maxV >= state.settings["59p1p"],
        "59P2": maxV >= (state.settings["59p2p"] || 145.0),
        "59Q1": maxV >= (state.settings["59q1p"] || 40.0),
        "81U1": state.frequency <= state.settings["81u1p"],
        "81O1": state.frequency >= (state.settings["81o1p"] || 62.0),
        "81R1": dfdtTrip,
        "32P1": reversePowerTrip,
        "49T": state.rtd.bearing >= state.settings["49t"] && state.rtd.faultStatus === "NORMAL",
        "49WDGT": state.rtd.winding >= (state.settings["49wdgt"] || 115.0) && state.rtd.faultStatus === "NORMAL",
        "50BF": state.targets.brkrFail,
        "TARGET_RESET": false,
        "TRIP_LED": state.targets.trip,
        
        "LB01": state.localBits.lb01,
        "LB02": state.localBits.lb02,
        "LB03": state.localBits.lb03,
        "LB04": state.localBits.lb04,
        
        "LT01": state.latchBits.lt01,
        "LT02": state.latchBits.lt02,
        "LT03": state.latchBits.lt03,
        "LT04": state.latchBits.lt04
    };
    
    // Evaluate 51P Accumulator (Time Overcurrent Curve U3)
    let timeTrip51P = false;
    if (maxI >= state.settings["51p1p"] && state.breakerClosed) {
        const I_ratio = maxI / state.settings["51p1p"];
        if (I_ratio > 1.01) {
            const tripTimeSeconds = (19.61 / (Math.pow(I_ratio, 2) - 1)) * state.settings["51p1td"];
            state.tripAccumulator51P += 0.1;
            if (state.tripAccumulator51P >= tripTimeSeconds) {
                timeTrip51P = true;
            }
        }
    } else {
        state.tripAccumulator51P = 0;
    }
    elements["51P1T"] = timeTrip51P || state.targets.phaseOc;
    
    // Evaluate 51G Accumulator (Residual Ground curve U3)
    let timeTrip51G = false;
    if (state.currents.ig >= state.settings["51g1p"] && state.breakerClosed) {
        const I_ratio = state.currents.ig / state.settings["51g1p"];
        if (I_ratio > 1.01) {
            const tripTimeSeconds = (19.61 / (Math.pow(I_ratio, 2) - 1)) * state.settings["51g1td"];
            state.tripAccumulator51G += 0.1;
            if (state.tripAccumulator51G >= tripTimeSeconds) {
                timeTrip51G = true;
            }
        }
    } else {
        state.tripAccumulator51G = 0;
    }
    elements["51G1T"] = timeTrip51G || state.targets.gndOc;
    
    // Evaluate Latch Set/Reset dynamically
    state.latchBits.lt01 = (evaluateSELogic(state.settings["lt01_set"], elements) || state.latchBits.lt01) && !evaluateSELogic(state.settings["lt01_rst"], elements);
    state.latchBits.lt02 = (evaluateSELogic(state.settings["lt02_set"], elements) || state.latchBits.lt02) && !evaluateSELogic(state.settings["lt02_rst"], elements);
    state.latchBits.lt03 = (evaluateSELogic(state.settings["lt03_set"], elements) || state.latchBits.lt03) && !evaluateSELogic(state.settings["lt03_rst"], elements);
    state.latchBits.lt04 = (evaluateSELogic(state.settings["lt04_set"], elements) || state.latchBits.lt04) && !evaluateSELogic(state.settings["lt04_rst"], elements);
    
    // Refresh elements structure to hold latest latches
    elements["LT01"] = state.latchBits.lt01;
    elements["LT02"] = state.latchBits.lt02;
    elements["LT03"] = state.latchBits.lt03;
    elements["LT04"] = state.latchBits.lt04;
    
    // Evaluate custom logical variables SV01-SV04
    state.svStates.sv01 = evaluateSELogic(state.settings["sv01"], elements);
    state.svStates.sv02 = evaluateSELogic(state.settings["sv02"], elements);
    state.svStates.sv03 = evaluateSELogic(state.settings["sv03"], elements);
    state.svStates.sv04 = evaluateSELogic(state.settings["sv04"], elements);
    
    elements["SV01"] = state.svStates.sv01;
    elements["SV02"] = state.svStates.sv02;
    elements["SV03"] = state.svStates.sv03;
    elements["SV04"] = state.svStates.sv04;
    
    // Evaluate trip equation dynamically
    const tripAsserted = evaluateSELogic(state.settings["selogic_trip"], elements);
    
    // If tripped and breaker closed, open breaker
    if (tripAsserted && state.breakerClosed) {
        state.breakerClosed = false;
        state.targets.trip = true;
        playBreakerClick(true);
        state.faultDistance = Math.max(0.1, Math.min(50.0, 100.0 / maxI)).toFixed(2);
        
        // Assert specific target flags based on which elements caused the trip
        if (elements["50P1"] || elements["50P2"]) state.targets.instOc = true;
        if (elements["51P1T"]) state.targets.phaseOc = true;
        if (elements["50G1"] || elements["51G1T"]) state.targets.gndOc = true;
        if (elements["50Q1"]) state.targets.negSeqOc = true;
        if (elements["81U1"] || elements["81O1"]) state.targets.ouFreq = true;
        
        // Breaker failure backup delay setup
        const bfDelay = state.settings["50bfd"] || 0.15;
        state.breakerFailActive = setTimeout(() => {
            if (!state.breakerClosed) {
                state.breakerFailActive = null;
            } else {
                state.targets.brkrFail = true;
                addEvent("BREAKER FAILURE DETECTED: TRIP BACKUP ACTIVE", "TRIP");
                showToast("BREAKER FAILURE ALARM", "TRIP");
            }
        }, bfDelay * 1000);
        
        // Add SER event
        let cause = "TRIP";
        if (elements["50P1"]) cause = "50P1 TRIP";
        else if (elements["51P1T"]) cause = "51P1T TRIP";
        else if (elements["50G1"]) cause = "50G1 TRIP";
        else if (elements["50Q1"]) cause = "50Q1 TRIP";
        else if (elements["50PAF"]) cause = "ARC FLASH TRIP";
        else if (elements["49T"]) cause = "RTD OVERTEMP TRIP";
        
        addEvent(cause, "TRIP");
        showToast(cause, "TRIP");
        
        // Calculate breaker wear
        const wearFactor = (maxI * maxI * 0.1);
        state.breakerOps += 1;
        state.breakerWear = Math.min(100, state.breakerWear + wearFactor);
        localStorage.setItem('sel_brkr_ops', state.breakerOps);
        localStorage.setItem('sel_brkr_wear', state.breakerWear.toFixed(2));
        
        // Trigger auto-recloser if active
        if (state.recloserState === "RESET" && state.settings["79shots"] > 0) {
            triggerRecloserCycle();
        }
    }
    
    // Sync live sliders values with indicators
    updateLiveMetrics();
    updateUI();
    drawPhasors();
}

function calculateNegativeSequence() {
    const ia = state.currents.ia;
    const ib = state.currents.ib;
    const ic = state.currents.ic;
    
    const avg = (ia + ib + ic) / 3;
    const dev = Math.max(Math.abs(ia - avg), Math.abs(ib - avg), Math.abs(ic - avg));
    state.currents.i2 = dev * 0.85; 
}

function triggerRecloserCycle() {
    state.recloserState = "CYCLE";
    state.recloseShot += 1;
    
    const maxShots = state.settings["79shots"] || 1;
    if (state.recloseShot > maxShots) {
        state.recloserState = "LOCKOUT";
        addEvent(`79 RECLOSING FAILED - MAX SHOTS REACHED. LOCKOUT`, "TRIP");
        return;
    }
    
    addEvent(`AUTO-RECLOSER (79) SHOT ${state.recloseShot} ACTIVE`, "INFO");
    
    let deadTime = state.settings["79oi1"] || 2.5;
    if (state.recloseShot === 2) deadTime = state.settings["79oi2"] || 5.0;
    if (state.recloseShot === 3) deadTime = state.settings["79oi3"] || 10.0;
    if (state.recloseShot >= 4) deadTime = state.settings["79oi4"] || 15.0;
    
    logTest(`[79 RECLOSER] Cycle interval started. Dead-time: ${deadTime}s...`);
    
    state.recloserActiveTimer = setTimeout(() => {
        if (Math.abs(state.syncAngle) > (state.settings["25ang"] || 20.0)) {
            state.recloserState = "LOCKOUT";
            addEvent("79 CLOSE BLOCKED - SYNC OUT OF LIMITS. LOCKOUT", "TRIP");
            logTest("[79 RECLOSER] Sync check failed. Drive to lockout.");
            updateUI();
            return;
        }
        
        state.breakerClosed = true;
        addEvent(`79 RECLOSE SHOT ${state.recloseShot} CLOSE COMMAND`, "OK");
        logTest("[79 RECLOSER] Close command issued. Breaker closed.");
        updateUI();
        
        const resetDelay = state.settings["79rsld"] || 30;
        setTimeout(() => {
            if (state.breakerClosed && state.recloserState === "CYCLE") {
                state.recloserState = "RESET";
                state.recloseShot = 0;
                addEvent("79 AUTO-RECLOSE SUCCESSFUL. SYSTEM NORMAL", "OK");
                logTest("[79 RECLOSER] Reset delay expired. Recloser back in RESET.");
                updateUI();
            }
        }, resetDelay * 1000);
        
    }, deadTime * 1000);
}

// ----------------------------------------------------
// VIRTUAL DOBLE/OMICRON TEST RUNNER
// ----------------------------------------------------
function logTest(msg) {
    const timestamp = new Date().toLocaleTimeString();
    state.testset.log.push(`[${timestamp}] ${msg}`);
    if (state.testset.log.length > 50) state.testset.log.shift();
    
    dom.testsetLog.innerHTML = state.testset.log.join("<br>");
    dom.testsetLog.scrollTop = dom.testsetLog.scrollHeight;
}

function updateTestsetProgress() {
    dom.testsetProgressText.innerText = `${state.testset.progress}%`;
    dom.testsetProgressBar.style.width = `${state.testset.progress}%`;
}

function runVirtualTest() {
    if (state.isBooting) {
        showToast("Relay rebooting", "WARNING");
        return;
    }
    if (state.testset.active) return;
    
    const testType = dom.testsetSelect.value;
    state.testset.active = true;
    state.testset.type = testType;
    state.testset.state = "RUNNING";
    state.testset.progress = 0;
    state.testset.log = [];
    
    state.testset.originalValues = {
        ia: parseFloat(dom.inputIa.value),
        ib: parseFloat(dom.inputIb.value),
        ic: parseFloat(dom.inputIc.value),
        ig: parseFloat(dom.inputIg.value),
        freq: parseFloat(dom.inputFreq.value)
    };
    
    dom.btnTestsetRun.disabled = true;
    dom.btnTestsetStop.disabled = false;
    dom.testsetState.innerText = "RUNNING";
    
    logTest(`Starting automated test: ${testType}...`);
    
    if (testType === "50P_SWEEP") {
        state.currents.ia = 1.0;
        dom.inputIa.value = 1.0;
        updateInjectorLabels();
        
        state.testset.timer = setInterval(() => {
            state.currents.ia += 0.25;
            if (state.currents.ia > 15.0) state.currents.ia = 15.0;
            dom.inputIa.value = state.currents.ia.toFixed(2);
            updateInjectorLabels();
            
            state.testset.progress = Math.min(100, Math.floor(((state.currents.ia - 1.0) / 14.0) * 100));
            updateTestsetProgress();
            
            logTest(`Ramping Phase A current: ${state.currents.ia.toFixed(2)} A...`);
            
            const pickupSetting = state.settings["50p1p"] || 5.0;
            if (state.currents.ia >= pickupSetting) {
                clearInterval(state.testset.timer);
                logTest(`>>> Pickup asserted! 50P1 asserts at ${state.currents.ia.toFixed(2)} A (Setting: ${pickupSetting.toFixed(2)} A).`);
                generateTestReport("50P Instantaneous Phase Overcurrent", pickupSetting, state.currents.ia.toFixed(2), "PASS");
                stopVirtualTest(true);
            } else if (state.currents.ia >= 15.0) {
                clearInterval(state.testset.timer);
                logTest(">>> Sweep completed at 15A limit without overcurrent pickup assert!");
                generateTestReport("50P Instantaneous Phase Overcurrent", pickupSetting, "N/A (Limit reached)", "FAIL");
                stopVirtualTest(false);
            }
        }, 150);
    } else if (testType === "51P_TIMING") {
        const pickupSetting = state.settings["51p1p"] || 2.0;
        const td = state.settings["51p1td"] || 1.0;
        const testCurrent = pickupSetting * 3.0;
        
        logTest(`51P Pickup setting: ${pickupSetting.toFixed(2)} A. Injected 3x fault: ${testCurrent.toFixed(2)} A.`);
        
        const expectedTimeSec = (19.61 / (Math.pow(3, 2) - 1)) * td;
        logTest(`Expected timing limit: ${expectedTimeSec.toFixed(2)} seconds.`);
        
        state.currents.ia = testCurrent;
        dom.inputIa.value = testCurrent;
        updateInjectorLabels();
        
        let timeElapsed = 0.0;
        state.testset.timer = setInterval(() => {
            timeElapsed += 0.1;
            state.testset.progress = Math.min(99, Math.floor((timeElapsed / expectedTimeSec) * 100));
            updateTestsetProgress();
            
            logTest(`Injected fault duration: ${timeElapsed.toFixed(1)} s...`);
            
            if (state.targets.trip || !state.breakerClosed) {
                clearInterval(state.testset.timer);
                logTest(`>>> TRIP assert! Contacts closed in ${timeElapsed.toFixed(2)} s.`);
                
                const deviation = Math.abs(timeElapsed - expectedTimeSec) / expectedTimeSec;
                const status = deviation <= 0.1 ? "PASS" : "FAIL";
                generateTestReport("51P Time Overcurrent (3x Pickup)", expectedTimeSec.toFixed(2) + "s", timeElapsed.toFixed(2) + "s", status);
                stopVirtualTest(true);
            } else if (timeElapsed >= expectedTimeSec * 2.0) {
                clearInterval(state.testset.timer);
                logTest(">>> Timing sweep timeout. No trip contacts asserted.");
                generateTestReport("51P Time Overcurrent (3x Pickup)", expectedTimeSec.toFixed(2) + "s", "Timeout", "FAIL");
                stopVirtualTest(false);
            }
        }, 100);
    } else if (testType === "50G_SWEEP") {
        state.currents.ig = 0.0;
        dom.inputIg.value = 0.0;
        updateInjectorLabels();
        
        state.testset.timer = setInterval(() => {
            state.currents.ig += 0.2;
            if (state.currents.ig > 10.0) state.currents.ig = 10.0;
            dom.inputIg.value = state.currents.ig.toFixed(2);
            updateInjectorLabels();
            
            state.testset.progress = Math.min(100, Math.floor((state.currents.ig / 10.0) * 100));
            updateTestsetProgress();
            
            logTest(`Ramping Ground current: ${state.currents.ig.toFixed(2)} A...`);
            
            const pickupSetting = state.settings["50g1p"] || 3.0;
            if (state.currents.ig >= pickupSetting) {
                clearInterval(state.testset.timer);
                logTest(`>>> Ground pickup asserted! 50G1 asserts at ${state.currents.ig.toFixed(2)} A.`);
                generateTestReport("50G Ground Overcurrent Sweep", pickupSetting, state.currents.ig.toFixed(2), "PASS");
                stopVirtualTest(true);
            } else if (state.currents.ig >= 10.0) {
                clearInterval(state.testset.timer);
                logTest(">>> Ground sweep finished at limit without asserts.");
                generateTestReport("50G Ground Overcurrent Sweep", pickupSetting, "N/A", "FAIL");
                stopVirtualTest(false);
            }
        }, 150);
    } else if (testType === "81U_SWEEP") {
        state.frequency = 60.0;
        dom.inputFreq.value = 60.0;
        updateInjectorLabels();
        
        state.testset.timer = setInterval(() => {
            state.frequency -= 0.1;
            if (state.frequency < 45.0) state.frequency = 45.0;
            dom.inputFreq.value = state.frequency.toFixed(2);
            updateInjectorLabels();
            
            state.testset.progress = Math.min(100, Math.floor(((60.0 - state.frequency) / 15.0) * 100));
            updateTestsetProgress();
            
            logTest(`Sweeping frequency: ${state.frequency.toFixed(2)} Hz...`);
            
            const pickupSetting = state.settings["81u1p"] || 57.5;
            if (state.frequency <= pickupSetting) {
                clearInterval(state.testset.timer);
                logTest(`>>> Underfrequency pickup asserted! 81U1 asserts at ${state.frequency.toFixed(2)} Hz.`);
                generateTestReport("81U1 Underfrequency Sweep", pickupSetting, state.frequency.toFixed(2), "PASS");
                stopVirtualTest(true);
            } else if (state.frequency <= 45.0) {
                clearInterval(state.testset.timer);
                logTest(">>> Frequency sweep finished without asserts.");
                generateTestReport("81U1 Underfrequency Sweep", pickupSetting, "N/A", "FAIL");
                stopVirtualTest(false);
            }
        }, 200);
    }
}

function stopVirtualTest(completed = false) {
    if (!state.testset.active) return;
    
    clearInterval(state.testset.timer);
    state.testset.active = false;
    state.testset.state = completed ? "COMPLETED" : "ABORTED";
    dom.testsetState.innerText = state.testset.state;
    
    dom.btnTestsetRun.disabled = false;
    dom.btnTestsetStop.disabled = true;
    
    const o = state.testset.originalValues;
    state.currents.ia = o.ia;
    state.currents.ib = o.ib;
    state.currents.ic = o.ic;
    state.currents.ig = o.ig;
    state.frequency = o.freq;
    
    dom.inputIa.value = o.ia;
    dom.inputIb.value = o.ib;
    dom.inputIc.value = o.ic;
    dom.inputIg.value = o.ig;
    dom.inputFreq.value = o.freq;
    
    updateInjectorLabels();
    
    if (completed) {
        logTest("[TEST SET] Calibration test successfully finished. Diagnostic report generated.");
    } else {
        logTest("[TEST SET] Calibration testing was aborted. Settings restored.");
        state.testset.progress = 0;
        updateTestsetProgress();
    }
}

function generateTestReport(testName, setting, measured, result) {
    const reportHtml = `
        <table class="test-report-table">
            <thead>
                <tr>
                    <th>Test Parameter</th>
                    <th>Nominal Setting</th>
                    <th>Measured Value</th>
                    <th>NETA Status</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>${testName}</td>
                    <td>${setting}</td>
                    <td>${measured}</td>
                    <td><span class="badge ${result === 'PASS' ? 'badge-pass' : 'badge-fail'}">${result}</span></td>
                </tr>
                <tr>
                    <td>Test Date</td>
                    <td colspan="3">${state.dateString} ${state.timeString}</td>
                </tr>
                <tr>
                    <td>Secondary Test Set</td>
                    <td colspan="3">Omicron CMC 356 Virtual Injector</td>
                </tr>
            </tbody>
        </table>
    `;
    dom.testsetReportTableContainer.innerHTML = reportHtml;
}

// ----------------------------------------------------
// SETTINGS ACSELERATOR FILE LOADERS
// ----------------------------------------------------
function updateSettingsExportText() {
    if (!dom.acseleratorExportArea) return;
    
    let dump = `# SEL-751 settings profile export\n`;
    dump += `# Group ${state.currentGroup} active configuration\n`;
    dump += `# Date: ${state.dateString} | Time: ${state.timeString}\n\n`;
    
    for (let key in state.settings) {
        dump += `${key.toUpperCase()} = ${state.settings[key]}\n`;
    }
    dom.acseleratorExportArea.value = dump;
}

function importAcseleratorSettings() {
    const text = dom.acseleratorImportArea.value;
    if (!text || text.trim() === "") {
        showToast("Text area empty", "WARNING");
        return;
    }
    
    const lines = text.split('\n');
    let loadedCount = 0;
    
    for (let line of lines) {
        line = line.trim();
        if (line === "" || line.startsWith("#")) continue;
        
        const parts = line.split('=');
        if (parts.length === 2) {
            const key = parts[0].trim().toLowerCase();
            let val = parts[1].trim();
            
            if (state.settings[key] !== undefined) {
                if (!isNaN(val)) {
                    state.settings[key] = parseFloat(val);
                } else {
                    state.settings[key] = val.replace(/['"]+/g, '');
                }
                loadedCount++;
            }
        }
    }
    
    if (loadedCount > 0) {
        localStorage.setItem('sel_settings_static', JSON.stringify(state.settingsGroup));
        fillSettingsInputs();
        updateUI();
        updateSettingsExportText();
        addEvent(`BULK IMPORT SUCCESSFUL: ${loadedCount} PARAMS`, "OK");
        showToast(`Imported ${loadedCount} Settings!`, "INFO");
        
        dom.lcdScreen.style.opacity = 0.3;
        setTimeout(() => dom.lcdScreen.style.opacity = 1.0, 200);
    } else {
        showToast("No valid parameters found", "WARNING");
    }
}

// ----------------------------------------------------
// METER WRITERS
// ----------------------------------------------------
function updateLiveMetrics() {
    const scale = state.breakerClosed ? 1.0 : 0.0;
    const phA_multiplier = state.ctPolarityMismatch ? -1.0 : 1.0;
    const maxI = Math.max(Math.abs(state.currents.ia * phA_multiplier), state.currents.ib, state.currents.ic);
    
    const ia_fund = state.currents.ia * scale * phA_multiplier * state.calibration.iaGain;
    const ib_fund = state.currents.ib * scale * state.calibration.ibGain;
    const ic_fund = state.currents.ic * scale * state.calibration.icGain;
    
    const va_fund = state.voltages.va * state.calibration.vaGain;
    const vb_fund = state.voltages.vb * state.calibration.vbGain;
    const vc_fund = state.voltages.vc * state.calibration.vcGain;
    
    // Live mimic calculations
    dom.mimicIa.innerText = ia_fund.toFixed(2);
    dom.mimicV.innerText = (va_fund * Math.sqrt(3)).toFixed(1);
    
    const power = (Math.abs(ia_fund) + ib_fund + ic_fund) * va_fund * 0.95 / 1000;
    dom.mimicP.innerText = power.toFixed(2);

    // Update mimic disconnectors & ground switches visually
    const disc = document.getElementById('mimic-disconnector');
    if (disc) {
        const inner = disc.querySelector('.switch-inner');
        if (state.disconnectorClosed) {
            disc.className = "mimic-switch closed";
            disc.style.borderColor = "#fbbf24";
            if (inner) {
                inner.style.transform = "rotate(0deg)";
                inner.style.backgroundColor = "#fbbf24";
            }
        } else {
            disc.className = "mimic-switch open";
            disc.style.borderColor = "#64748b";
            if (inner) {
                inner.style.transform = "rotate(-45deg)";
                inner.style.backgroundColor = "#64748b";
            }
        }
    }

    const gnd = document.getElementById('mimic-ground-switch');
    if (gnd) {
        const inner = gnd.querySelector('.switch-inner');
        if (state.groundSwitchClosed) {
            gnd.className = "mimic-switch closed";
            gnd.style.borderColor = "#ef4444";
            if (inner) {
                inner.style.transform = "rotate(0deg)";
                inner.style.backgroundColor = "#ef4444";
            }
        } else {
            gnd.className = "mimic-switch open";
            gnd.style.borderColor = "#10b981";
            if (inner) {
                inner.style.transform = "rotate(-45deg)";
                inner.style.backgroundColor = "#10b981";
            }
        }
    }

    const status89 = document.getElementById('mimic-89-1-status');
    if (status89) status89.innerText = state.disconnectorClosed ? "CLOSED" : "OPEN";
    const status57 = document.getElementById('mimic-57-1-status');
    if (status57) status57.innerText = state.groundSwitchClosed ? "CLOSED (EARTHED)" : "OPEN (SAFE)";

    const brkSym = document.getElementById('breaker-symbol');
    if (brkSym) {
        if (state.breakerClosed) {
            brkSym.className = "breaker-symbol closed";
        } else {
            brkSym.className = "breaker-symbol open";
        }
    }

    const statusText = document.getElementById('mimic-status-text');
    if (statusText) {
        statusText.innerText = state.breakerClosed ? "CLOSED" : "OPEN";
        statusText.className = state.breakerClosed ? "status-closed" : "status-open";
    }
    
    // Polarity alarm overrides
    if (state.ctPolarityMismatch) {
        dom.mFundIa.className = "polarity-reversed";
        dom.mRmsIa.className = "polarity-reversed";
    } else {
        dom.mFundIa.className = "";
        dom.mRmsIa.className = "";
    }
    
    // Fundamental screen binds
    dom.mFundIa.innerText = ia_fund.toFixed(2);
    dom.mFundIb.innerText = ib_fund.toFixed(2);
    dom.mFundIc.innerText = ic_fund.toFixed(2);
    dom.mFundIg.innerText = state.currents.ig.toFixed(2);
    dom.mFundI2.innerText = state.currents.i2.toFixed(2);
    
    dom.mFundVa.innerText = va_fund.toFixed(1);
    dom.mFundVb.innerText = vb_fund.toFixed(1);
    dom.mFundVc.innerText = vc_fund.toFixed(1);
    dom.mFundVs.innerText = state.voltages.vs.toFixed(1);
    dom.mFundAng.innerText = state.syncAngle.toFixed(1) + "°";
    
    // RMS values
    dom.mRmsIa.innerText = (Math.abs(ia_fund) * 1.002).toFixed(2);
    dom.mRmsIb.innerText = (ib_fund * 1.002).toFixed(2);
    dom.mRmsIc.innerText = (ic_fund * 1.002).toFixed(2);
    dom.mRmsFreq.innerText = state.frequency.toFixed(2);
    dom.mRmsVa.innerText = (va_fund * 1.001).toFixed(1);
    dom.mRmsVb.innerText = (vb_fund * 1.001).toFixed(1);
    dom.mRmsVc.innerText = (vc_fund * 1.001).toFixed(1);
    dom.mRmsPf.innerText = (0.94 + Math.random() * 0.02).toFixed(2);
    
    // Thermals
    dom.mThermRtd1.innerText = state.rtd.bearing.toFixed(1);
    dom.mThermRtd2.innerText = state.rtd.winding.toFixed(1);
    dom.mThermRtd3.innerText = state.rtd.ambient.toFixed(1);
    dom.mThermRtd4.innerText = state.rtd.other.toFixed(1);
    dom.mThermRtd1Stat.innerText = state.rtd.faultStatus;
    dom.mThermRtd2Stat.innerText = state.rtd.faultStatus;
    dom.mThermRtd3Stat.innerText = state.rtd.faultStatus;
    dom.mThermRtd4Stat.innerText = state.rtd.faultStatus;
    
    const lineLoad = (Math.abs(ia_fund) / 15 * 100).toFixed(1);
    dom.mThermLine.innerText = lineLoad + "%";
    dom.mThermLineStat.innerText = parseFloat(lineLoad) > 85 ? "ALARM" : "OK";
    
    // Demand view
    dom.mDemIa.innerText = Math.abs(ia_fund).toFixed(2);
    dom.mDemIb.innerText = ib_fund.toFixed(2);
    dom.mDemIc.innerText = ic_fund.toFixed(2);
    dom.mDemIg.innerText = state.currents.ig.toFixed(2);
    dom.mDemPia.innerText = (Math.abs(ia_fund) * 1.25).toFixed(2);
    dom.mDemPib.innerText = (ib_fund * 1.25).toFixed(2);
    dom.mDemPic.innerText = (ic_fund * 1.25).toFixed(2);
    dom.mDemPig.innerText = (state.currents.ig * 1.25).toFixed(2);
    
    // Energy view
    dom.mNrgP.innerText = power.toFixed(3);
    dom.mNrgQ.innerText = (power * 0.312).toFixed(3);
    dom.mNrgPf.innerText = "0.95 " + (power > 0 ? "LAG" : "LEAD");
    
    // Math variables
    dom.mMathMv1.innerText = (Math.abs(ia_fund) > 2.0 && va_fund < 100) ? "TRUE" : "FALSE";
    dom.mMathMv2.innerText = (state.currents.ig > 1.0 || state.currents.i2 > 1.5) ? "TRUE" : "FALSE";
    dom.mMathMv3.innerText = (state.arcLightSensors.af1 && (maxI >= state.settings["50paf"])) ? "TRUE" : "FALSE";
    
    // Lights
    dom.mLightAf1.innerText = state.arcLightSensors.af1 ? "1500" : "42";
    dom.mLightAf2.innerText = state.arcLightSensors.af2 ? "1500" : "40";
    dom.mLightAf3.innerText = state.arcLightSensors.af3 ? "1500" : "38";
    dom.mLightAf4.innerText = state.arcLightSensors.af4 ? "1500" : "41";
    
    // Monitor binds
    dom.monBrkOps.innerText = state.breakerOps;
    dom.monBrkWear.innerText = state.breakerWear.toFixed(1) + "%";
    dom.monBrkState.innerText = state.breakerClosed ? t("CLOSED") + " (OK)" : t("OPEN");
    dom.monBrkState.className = state.breakerClosed ? "status-ok" : "status-warning";
    
    // Fault locator distance summary update
    if (state.faultDistance) {
        dom.repSumLoc.innerText = state.faultDistance + " miles";
    } else {
        dom.repSumLoc.innerText = "N/A";
    }

    // Time-overcurrent curves operating dot tracking (Feature 11)
    const dot = document.getElementById('toc-operating-dot');
    if (dot) {
        if (state.breakerClosed && maxI >= state.settings["51p1p"]) {
            dot.setAttribute('opacity', '1');
            const mult = Math.min(8.0, maxI / state.settings["51p1p"]);
            const cx = 40 + ((mult - 1) / 7.0) * 300;
            const I_ratio = maxI / state.settings["51p1p"];
            const t_trip = (19.61 / (Math.pow(I_ratio, 2) - 1)) * state.settings["51p1td"];
            const cy = 180 - (Math.min(10.0, t_trip) / 10.0) * 160;
            dot.setAttribute('cx', cx.toString());
            dot.setAttribute('cy', cy.toString());
        } else {
            dot.setAttribute('opacity', '0');
        }
    }
    
    dom.monBatV.innerText = state.dcBattery.toFixed(1) + " V";
    
    dom.monRtd1Cond.innerText = state.rtd.faultStatus;
    dom.monRtd2Cond.innerText = state.rtd.faultStatus;
    dom.monRtd3Cond.innerText = state.rtd.faultStatus;
    dom.monRtd4Cond.innerText = state.rtd.faultStatus;
    
    // Contact testing indicator
    dom.tsOut101State.innerText = state.targets.trip ? "TRIPPED (ENERGIZED)" : "NORMAL (DE-ENERGIZED)";
    dom.tsOut102State.innerText = state.breakerClosePending ? "CLOSING (PULSED)" : "NORMAL";
    dom.tsOut103State.innerText = state.warningState ? "ALARM (ENERGIZED)" : "NORMAL";
    
    // Diagnostic Warnings lists
    dom.tsWarningList.innerHTML = "";
    if (state.warningState) {
        dom.tsWarningList.innerHTML += `<li class="warning-li-alarm">${t("Warning:")} ${state.warningState.toUpperCase()}</li>`;
    }
    if (state.targets.trip) {
        dom.tsWarningList.innerHTML += `<li class="warning-li-trip">${t("* RELAY TRIP *")} active. Clear targets.</li>`;
    }
    if (!state.warningState && !state.targets.trip) {
        dom.tsWarningList.innerHTML += `<li class="warning-li-ok">No active warnings or failures. Relay healthy.</li>`;
    }
    
    dom.tsAf1Light.innerText = state.arcLightSensors.af1 ? "LIGHT SENSED" : "DARK";
    dom.tsAf2Light.innerText = state.arcLightSensors.af2 ? "LIGHT SENSED" : "DARK";
    dom.tsAf3Light.innerText = state.arcLightSensors.af3 ? "LIGHT SENSED" : "DARK";
    dom.tsAf4Light.innerText = state.arcLightSensors.af4 ? "LIGHT SENSED" : "DARK";
    
    dom.tsStatusLang.innerText = state.language === "ES" ? "SPANISH (ESPAÑOL)" : "ENGLISH";
}

function updateEventsTab() {
    if (dom.eventsLogList) {
        dom.eventsLogList.innerHTML = '';
        state.events.forEach(evt => {
            const item = document.createElement('div');
            item.className = 'event-item';
            let stateClass = 'event-state-info';
            if (evt.state === 'TRIP') stateClass = 'event-state-trip';
            if (evt.state === 'OK') stateClass = 'event-state-ok';
            item.innerHTML = `<span>${evt.timestamp}</span><span>${evt.description}</span><span class="${stateClass}">${evt.state}</span>`;
            dom.eventsLogList.appendChild(item);
        });
    }
    
    if (dom.tsEventsLogList) {
        dom.tsEventsLogList.innerHTML = '';
        state.events.forEach(evt => {
            const item = document.createElement('div');
            item.className = 'event-item';
            let stateClass = 'event-state-info';
            if (evt.state === 'TRIP') stateClass = 'event-state-trip';
            if (evt.state === 'OK') stateClass = 'event-state-ok';
            item.innerHTML = `<span>${evt.timestamp}</span><span>${evt.description}</span><span class="${stateClass}">${evt.state}</span>`;
            dom.tsEventsLogList.appendChild(item);
        });
    }
}

function updateUI() {
    if (state.isBooting) return;
    
    dom.ledEn.classList.toggle('active', state.targets.enabled);
    dom.ledTrip.classList.toggle('active', state.targets.trip);
    
    const evaluateTargetLed = (ledElement, ledFormulaKey, colorKey) => {
        const formula = state.settings[ledFormulaKey];
        const color = state.settings[colorKey] || "R"; 
        
        let elements = {
            "50P1": Math.max(state.currents.ia, state.currents.ib, state.currents.ic) >= state.settings["50p1p"],
            "51P1T": state.targets.phaseOc,
            "50G1": state.currents.ig >= state.settings["50g1p"],
            "50Q1": state.currents.i2 >= (state.settings["50q1p"] || 2.0),
            "81U1": state.frequency <= state.settings["81u1p"],
            "81O1": state.frequency >= (state.settings["81o1p"] || 62.0),
            "27P1": Math.min(state.voltages.va, state.voltages.vb, state.voltages.vc) <= state.settings["27p1p"],
            "59P1": Math.max(state.voltages.va, state.voltages.vb, state.voltages.vc) >= state.settings["59p1p"],
            "TRIP_LED": state.targets.trip,
            "50BF": state.targets.brkrFail
        };
        
        const active = evaluateSELogic(formula, state.lastElements || elements);
        ledElement.classList.toggle('active', active);
        
        ledElement.classList.remove('led-red', 'led-green', 'led-amber');
        if (color === "R") ledElement.classList.add('led-red');
        else if (color === "G") ledElement.classList.add('led-green');
        else if (color === "A") ledElement.classList.add('led-amber');
    };
    
    evaluateTargetLed(dom.ledT1, "t01_led", "t01ledc");
    evaluateTargetLed(dom.ledT2, "t02_led", "t02ledc");
    evaluateTargetLed(dom.ledT3, "t03_led", "t03ledc");
    evaluateTargetLed(dom.ledT4, "t04_led", "t04ledc");
    evaluateTargetLed(dom.ledT5, "t05_led", "t05ledc");
    evaluateTargetLed(dom.ledT6, "t06_led", "t06ledc");
    
    dom.ledT6.classList.toggle('active', state.targets.brkrFail || dom.ledT6.classList.contains('active'));
    
    if (!state.breakerClosePending) {
        dom.ledCloseBot.classList.toggle('active', state.breakerClosed);
    }
    dom.ledCloseTop.classList.toggle('active', state.breakerLocked); 
    
    if (!state.breakerTripPending) {
        dom.ledTripBot.classList.toggle('active', !state.breakerClosed);
    }
    
    if (state.targets.brkrFail) {
        dom.diagIcon.className = "diag-icon red";
    } else if (state.warningState || state.lossOfPotential) {
        dom.diagIcon.className = "diag-icon amber";
    } else {
        dom.diagIcon.className = "diag-icon green";
    }
    
    document.getElementById('lbl-feeder-ts').innerText = state.language === "ES" ? "ALIMENTADOR 101" : "FEEDER 101";
    updateLcdLines();
}

function setAllLEDs(active) {
    const leds = document.querySelectorAll('.led-indicator');
    leds.forEach(led => led.classList.toggle('active', active));
}

// ----------------------------------------------------
// 2x16 LCD MENU STATE MACHINE
// ----------------------------------------------------
function updateLcdLines() {
    if (state.isBooting) return;
    
    let line1 = "";
    let line2 = "";
    
    if (state.diagnosticFailure) {
        line1 = "FATAL HARDWAREERR";
        line2 = state.diagnosticFailure === "RAM_FAIL" ? "ERR 0001 RAM FAIL" : "ERR 0002 A/D FAIL";
        dom.lcdLine1.innerText = line1;
        dom.lcdLine2.innerText = line2;
        return;
    }
    
    if (state.lcd.contrastScreen) {
        line1 = t("CONTRAST ADJ");
        line2 = `[${"=".repeat(Math.floor(state.lcd.contrastVal/10)).padEnd(10, " ")}] ${state.lcd.contrastVal}%`;
    } else {
        switch (state.lcd.mode) {
            case 'HOME':
                line1 = "SEL-751";
                if (state.targets.trip) {
                    line2 = t("* RELAY TRIP *");
                } else if (state.lossOfPotential) {
                    line2 = t("* LOP ALARM *");
                } else if (state.warningState) {
                    line2 = `* ${t(state.warningState).toUpperCase()} *`;
                } else {
                    line2 = t("FEEDER RELAY");
                }
                break;
                
            case 'MAIN_MENU':
                line1 = "MAIN MENU";
                line2 = `>${t(MAIN_MENU_ITEMS[state.lcd.menuIndex])}`;
                break;
                
            case 'METER':
                line1 = t("METER DATA");
                if (state.lcd.subMenuIndex === 0) {
                    line2 = `Ia:${state.currents.ia.toFixed(2)} Ib:${state.currents.ib.toFixed(2)}`;
                } else if (state.lcd.subMenuIndex === 1) {
                    line2 = `Ic:${state.currents.ic.toFixed(2)} Ig:${state.currents.ig.toFixed(2)}`;
                } else {
                    line2 = `Freq: ${state.frequency.toFixed(1)} Hz`;
                }
                break;
                
            case 'EVENTS':
                line1 = t("LATEST EVENTS");
                if (state.events.length === 0) {
                    line2 = t("NO EVENTS FOUND");
                } else {
                    const evt = state.events[Math.min(state.lcd.subMenuIndex, state.events.length - 1)];
                    line1 = `EVT ${state.lcd.subMenuIndex + 1}/${state.events.length}`;
                    line2 = evt.description.substring(0, 16);
                }
                break;
                
            case 'TARGETS':
                line1 = t("ACTIVE TARGETS");
                const activeTargets = Object.keys(state.targets).filter(k => state.targets[k] && k !== 'enabled');
                if (activeTargets.length === 0) {
                    line2 = t("NO TARGETS ACTIVE");
                } else {
                    line2 = activeTargets[state.lcd.subMenuIndex % activeTargets.length].toUpperCase();
                }
                break;
                
            case 'PASSWORD':
                line1 = t("ENTER PASSWORD:");
                line2 = "*".repeat(state.lcd.passwordInput.length);
                break;
                
            case 'CONTROL':
                line1 = t("BREAKER CONTROL");
                line2 = `>${t(CONTROL_MENU_ITEMS[state.lcd.subMenuIndex])}`;
                break;
                
            case 'STATUS':
                line1 = t("DEVICE STATUS");
                if (state.lcd.subMenuIndex === 0) line2 = "TEMP: 35.8 C";
                else if (state.lcd.subMenuIndex === 1) line2 = `BATTERY: ${state.dcBattery.toFixed(1)}V`;
                else if (state.lcd.subMenuIndex === 2) line2 = `BRK OPS: ${state.breakerOps}`;
                else if (state.lcd.subMenuIndex === 3) line2 = `BRK WEAR: ${state.breakerWear.toFixed(1)}%`;
                else line2 = t("BACK");
                break;
        }
    }
    
    dom.lcdLine1.innerText = line1.padEnd(16, " ");
    dom.lcdLine2.innerText = line2.padEnd(16, " ");
}

function handleHomeKey() {
    state.lcd.mode = 'HOME';
    state.lcd.contrastScreen = false;
    updateUI();
}

function handleEscKey() {
    if (state.lcd.contrastScreen) {
        state.lcd.contrastScreen = false;
    } else if (state.lcd.mode === 'MAIN_MENU') {
        state.lcd.mode = 'HOME';
    } else if (state.lcd.mode !== 'HOME') {
        state.lcd.mode = 'MAIN_MENU';
    }
    updateUI();
}

function handleEntKey() {
    if (state.lcd.contrastScreen) {
        state.lcd.contrastScreen = false;
        updateUI();
        return;
    }
    
    switch (state.lcd.mode) {
        case 'HOME':
            state.lcd.mode = 'MAIN_MENU';
            state.lcd.menuIndex = 0;
            break;
            
        case 'MAIN_MENU':
            const choice = MAIN_MENU_ITEMS[state.lcd.menuIndex];
            if (choice === 'QUIT') {
                state.lcd.mode = 'HOME';
            } else if (choice === 'CONTROL' && !state.lcd.authorized) {
                state.lcd.mode = 'PASSWORD';
                state.lcd.passwordInput = "";
            } else {
                state.lcd.mode = choice;
                state.lcd.subMenuIndex = 0;
            }
            break;
            
        case 'PASSWORD':
            if (state.lcd.passwordInput.toUpperCase() === "OTTER" || state.lcd.passwordInput === "2") {
                state.lcd.authorized = true;
                state.lcd.mode = 'CONTROL';
                state.lcd.subMenuIndex = 0;
            } else {
                state.lcd.mode = 'MAIN_MENU';
                showToast(t("INVALID PASSWORD (DEFAULT: OTTER)"), "WARNING");
            }
            break;
            
        case 'CONTROL':
            const ctrlChoice = CONTROL_MENU_ITEMS[state.lcd.subMenuIndex];
            if (ctrlChoice === 'OPEN BREAKER') {
                state.breakerClosed = false;
                state.recloserState = "LOCKOUT";
                addEvent("BREAKER OPEN FROM LCD CONTROL MENU", "INFO");
            } else if (ctrlChoice === 'CLOSE BREAKER') {
                if (state.breakerLocked) {
                    showToast("CLOSE BLOCKED: LOCKED", "WARNING");
                } else if (Math.abs(state.syncAngle) > (state.settings["25ang"] || 20.0)) {
                    showToast("CLOSE BLOCKED: SYNC FAIL", "WARNING");
                } else {
                    state.breakerClosed = true;
                    state.recloserState = "RESET";
                    addEvent("BREAKER CLOSE FROM LCD CONTROL MENU", "OK");
                }
            }
            state.lcd.mode = 'MAIN_MENU';
            break;
            
        case 'STATUS':
            if (state.lcd.subMenuIndex === 4) {
                state.lcd.mode = 'MAIN_MENU';
            }
            break;
    }
    updateUI();
}

function handleUpKey() {
    if (state.lcd.contrastScreen) {
        state.lcd.contrastVal = Math.min(100, state.lcd.contrastVal + 10);
    } else if (state.lcd.mode === 'MAIN_MENU') {
        state.lcd.menuIndex = (state.lcd.menuIndex - 1 + MAIN_MENU_ITEMS.length) % MAIN_MENU_ITEMS.length;
    } else if (state.lcd.mode === 'METER' || state.lcd.mode === 'EVENTS' || state.lcd.mode === 'TARGETS' || state.lcd.mode === 'CONTROL' || state.lcd.mode === 'STATUS') {
        state.lcd.subMenuIndex = Math.max(0, state.lcd.subMenuIndex - 1);
    }
    updateUI();
}

function handleDownKey() {
    if (state.lcd.contrastScreen) {
        state.lcd.contrastVal = Math.max(10, state.lcd.contrastVal - 10);
    } else if (state.lcd.mode === 'MAIN_MENU') {
        state.lcd.menuIndex = (state.lcd.menuIndex + 1) % MAIN_MENU_ITEMS.length;
    } else if (state.lcd.mode === 'METER') {
        state.lcd.subMenuIndex = (state.lcd.subMenuIndex + 1) % 3;
    } else if (state.lcd.mode === 'EVENTS') {
        state.lcd.subMenuIndex = Math.min(state.events.length - 1, state.lcd.subMenuIndex + 1);
    } else if (state.lcd.mode === 'TARGETS') {
        const activeTargets = Object.keys(state.targets).filter(k => state.targets[k] && k !== 'enabled');
        if (activeTargets.length > 0) {
            state.lcd.subMenuIndex = (state.lcd.subMenuIndex + 1) % activeTargets.length;
        }
    } else if (state.lcd.mode === 'CONTROL') {
        state.lcd.subMenuIndex = (state.lcd.subMenuIndex + 1) % CONTROL_MENU_ITEMS.length;
    } else if (state.lcd.mode === 'STATUS') {
        state.lcd.subMenuIndex = (state.lcd.subMenuIndex + 1) % 5;
    }
    updateUI();
}

function showToast(message, type = "TRIP") {
    dom.toast.innerText = message;
    dom.toast.className = `toast ${type === 'TRIP' ? 'bg-red' : 'bg-blue'}`;
    dom.toast.style.backgroundColor = type === 'TRIP' ? '#ef4444' : '#2563eb';
    dom.toast.classList.remove('hidden');
    setTimeout(() => dom.toast.classList.add('hidden'), 3000);
    
    if (type === 'TRIP') {
        const flash = document.getElementById('trip-flash-overlay');
        if (flash) {
            flash.classList.remove('hidden');
            flash.style.animation = 'none';
            flash.offsetHeight; /* trigger reflow */
            flash.style.animation = '';
            setTimeout(() => flash.classList.add('hidden'), 800);
        }
    }
}

function setupEventListeners() {
    dom.btnLangEn.addEventListener('click', () => {
        state.language = "EN";
        localStorage.setItem('sel_language', "EN");
        toggleLanguageButtons();
        updateUI();
    });
    dom.btnLangEs.addEventListener('click', () => {
        state.language = "ES";
        localStorage.setItem('sel_language', "ES");
        toggleLanguageButtons();
        updateUI();
    });
    
    const physicalKeypad = document.querySelector('.physical-keypad-panel');
    const btnPhysHome = document.getElementById('btn-physical-home');

    dom.btnLcdMode.addEventListener('click', () => {
        dom.lcdScreen.classList.remove('hidden');
        dom.touchScreen.classList.add('hidden');
        dom.btnLcdMode.classList.add('active');
        dom.btnTouchMode.classList.remove('active');
        if (physicalKeypad) physicalKeypad.classList.remove('hidden');
        if (btnPhysHome) btnPhysHome.classList.add('hidden');
        updateUI();
    });
    dom.btnTouchMode.addEventListener('click', () => {
        dom.lcdScreen.classList.add('hidden');
        dom.touchScreen.classList.remove('hidden');
        dom.btnLcdMode.classList.remove('active');
        dom.btnTouchMode.classList.add('active');
        if (physicalKeypad) physicalKeypad.classList.add('hidden');
        if (btnPhysHome) btnPhysHome.classList.remove('hidden');
        updateUI();
    });

    if (btnPhysHome) {
        btnPhysHome.addEventListener('click', () => {
            playKeyClick();
            state.tsNavStack = ["ts-screen-home"];
            showActiveTouchTab("ts-screen-home");
        });
    }

    dom.btnViewPanel.addEventListener('click', () => {
        dom.mainLayout.classList.add('show-panel-only');
        dom.mainLayout.classList.remove('show-control-only');
        dom.btnViewPanel.classList.add('active');
        dom.btnViewControl.classList.remove('active');
    });

    dom.btnViewControl.addEventListener('click', () => {
        dom.mainLayout.classList.add('show-control-only');
        dom.mainLayout.classList.remove('show-panel-only');
        dom.btnViewPanel.classList.remove('active');
        dom.btnViewControl.classList.add('active');
    });
    
    const tabs = [
        { btn: dom.btnTabInjector, content: dom.tabContentInjector },
        { btn: dom.btnTabTerminal, content: dom.tabContentTerminal },
        { btn: dom.btnTabQuickset, content: dom.tabContentQuickset },
        { btn: dom.btnTabAcselerator, content: dom.tabContentAcselerator },
        { btn: dom.btnTabTestset, content: dom.tabContentTestset },
        { btn: dom.btnTabModbus, content: dom.tabContentModbus },
        { btn: dom.btnTabPractice, content: dom.tabContentPractice }
    ];
    
    tabs.forEach(tItem => {
        tItem.btn.addEventListener('click', () => {
            tItem.btn.classList.remove('blink-tab');
            tabs.forEach(item => {
                item.btn.classList.remove('active');
                item.content.classList.add('hidden');
            });
            tItem.btn.classList.add('active');
            tItem.content.classList.remove('hidden');
            
            if (tItem.btn === dom.btnTabAcselerator) {
                updateSettingsExportText();
            }
            if (tItem.btn === dom.btnTabPractice) {
                updatePracticePanel();
            }
        });
    });
    
    dom.btnPowerCycle.addEventListener('click', () => {
        bootRelay();
    });
    
    dom.inputCtPolarityMismatch.addEventListener('change', function() {
        state.ctPolarityMismatch = this.checked;
        addEvent("CT POLARITY MISMATCH: " + (this.checked ? "REVERSED" : "NORMAL"), "WARNING");
        updateUI();
    });
    
    const updateInputRange = (inputEl, stateGroup, stateKey, labelEl, suffix = "") => {
        inputEl.addEventListener('input', (e) => {
            if (state.testset.active) {
                showToast("Test set running", "WARNING");
                inputEl.value = state[stateGroup][stateKey];
                return;
            }
            state[stateGroup][stateKey] = parseFloat(e.target.value);
            labelEl.innerText = state[stateGroup][stateKey].toFixed(suffix === " V" || suffix === " °" ? 1 : 2);
            updateUI();
        });
    };
    
    updateInputRange(dom.inputIa, "currents", "ia", dom.valIa, " A");
    updateInputRange(dom.inputIb, "currents", "ib", dom.valIb, " A");
    updateInputRange(dom.inputIc, "currents", "ic", dom.valIc, " A");
    updateInputRange(dom.inputIg, "currents", "ig", dom.valIg, " A");
    
    updateInputRange(dom.inputVa, "voltages", "va", dom.valVa, " V");
    updateInputRange(dom.inputVb, "voltages", "vb", dom.valVb, " V");
    updateInputRange(dom.inputVc, "voltages", "vc", dom.valVc, " V");
    updateInputRange(dom.inputVs, "voltages", "vs", dom.valVs, " V");
    
    dom.inputFreq.addEventListener('input', (e) => {
        if (state.testset.active) {
            dom.inputFreq.value = state.frequency;
            return;
        }
        state.frequency = parseFloat(e.target.value);
        dom.valFreq.innerText = state.frequency.toFixed(1);
    });
    dom.inputSyncAng.addEventListener('input', (e) => {
        state.syncAngle = parseFloat(e.target.value);
        dom.valSyncAng.innerText = state.syncAngle.toFixed(1);
    });
    dom.inputTempBrg.addEventListener('input', (e) => {
        state.rtd.bearing = parseFloat(e.target.value);
        dom.valTempBrg.innerText = state.rtd.bearing.toFixed(1);
    });
    dom.inputTempWdg.addEventListener('input', (e) => {
        state.rtd.winding = parseFloat(e.target.value);
        dom.valTempWdg.innerText = state.rtd.winding.toFixed(1);
    });
    dom.inputDcBat.addEventListener('input', (e) => {
        state.dcBattery = parseFloat(e.target.value);
        dom.valDcBat.innerText = state.dcBattery.toFixed(1);
    });
    
    dom.inputCtr.addEventListener('input', (e) => {
        state.ctr = parseInt(e.target.value);
        dom.valCtr.innerText = state.ctr;
    });
    dom.inputCtrn.addEventListener('input', (e) => {
        state.ctrn = parseInt(e.target.value);
        dom.valCtrn.innerText = state.ctrn;
    });
    dom.inputPtr.addEventListener('input', (e) => {
        state.ptr = parseInt(e.target.value);
        dom.valPtr.innerText = state.ptr;
    });
    dom.inputPts.addEventListener('input', (e) => {
        state.pts = parseInt(e.target.value);
        dom.valPts.innerText = state.pts;
    });
    
    dom.inputTempAmb.addEventListener('input', (e) => {
        state.rtd.ambient = parseFloat(e.target.value);
        dom.valTempAmb.innerText = state.rtd.ambient.toFixed(1);
    });
    dom.inputTempOth.addEventListener('input', (e) => {
        state.rtd.other = parseFloat(e.target.value);
        dom.valTempOth.innerText = state.rtd.other.toFixed(1);
    });
    
    // Audio toggles
    dom.btnAudioOn.addEventListener('click', () => {
        state.audioEnabled = true;
        dom.btnAudioOn.classList.add('active');
        dom.btnAudioOff.classList.remove('active');
        initAudio();
        playKeyClick();
    });
    dom.btnAudioOff.addEventListener('click', () => {
        state.audioEnabled = false;
        dom.btnAudioOff.classList.add('active');
        dom.btnAudioOn.classList.remove('active');
    });

    // Mocks & Exports
    dom.btnMockRamFail.addEventListener('click', () => {
        state.diagnosticFailure = "RAM_FAIL";
        addEvent("RAM SELF-TEST DIAGNOSTIC FAILURE INJECTED", "ALARM");
        updateUI();
    });
    dom.btnMockAdFail.addEventListener('click', () => {
        state.diagnosticFailure = "AD_FAIL";
        addEvent("A/D CONVERTER CALIBRATION FAILURE INJECTED", "ALARM");
        updateUI();
    });
    dom.btnExportComtrade.addEventListener('click', () => {
        exportCOMTRADE();
    });

    // Harmonics
    dom.inputHarmonic3.addEventListener('input', (e) => {
        state.harmonic3 = parseInt(e.target.value);
        dom.valHarmonic3.innerText = state.harmonic3.toFixed(1);
    });
    dom.inputHarmonic5.addEventListener('input', (e) => {
        state.harmonic5 = parseInt(e.target.value);
        dom.valHarmonic5.innerText = state.harmonic5.toFixed(1);
    });
    
    dom.inputRtdFault.addEventListener('change', (e) => {
        state.rtd.faultStatus = e.target.value;
        addEvent(`RTD FAULT SWITCH: ${state.rtd.faultStatus}`, "WARNING");
    });
    dom.inputLrSwitch.addEventListener('change', (e) => {
        state.lrSwitch = e.target.value;
        dom.lrIndicator.innerText = state.lrSwitch;
        dom.lrIndicator.className = `lr-indicator ${state.lrSwitch.toLowerCase()}`;
        addEvent(`L/R SWITCH SET TO ${state.lrSwitch}`);
    });
    
    const bindLightSensor = (checkboxEl, key) => {
        checkboxEl.addEventListener('change', (e) => {
            state.arcLightSensors[key] = e.target.checked;
            addEvent(`ARC FLASH SENSOR ${key.toUpperCase()}: ${e.target.checked ? 'LIGHT DETECTED' : 'DARK'}`);
        });
    };
    bindLightSensor(dom.chkAf1, 'af1');
    bindLightSensor(dom.chkAf2, 'af2');
    bindLightSensor(dom.chkAf3, 'af3');
    bindLightSensor(dom.chkAf4, 'af4');
    
    dom.btnKeyEsc.addEventListener('click', () => { playKeyClick(); handleEscKey(); });
    dom.btnKeyUp.addEventListener('click', () => { playKeyClick(); handleUpKey(); });
    dom.btnKeyDown.addEventListener('click', () => { playKeyClick(); handleDownKey(); });
    dom.btnKeyEnt.addEventListener('click', () => { playKeyClick(); handleEntKey(); });
    dom.btnKeyLeft.addEventListener('click', () => {
        playKeyClick();
        if (state.lcd.mode === 'PASSWORD') {
            state.lcd.passwordInput = state.lcd.passwordInput.slice(0, -1);
            updateUI();
        } else if (state.lcd.mode === 'METER' || state.lcd.mode === 'EVENTS' || state.lcd.mode === 'TARGETS') {
            state.lcd.mode = 'MAIN_MENU';
            updateUI();
        }
    });
    dom.btnKeyRight.addEventListener('click', () => {
        playKeyClick();
        if (state.lcd.mode === 'PASSWORD') {
            state.lcd.passwordInput += "2";
            updateUI();
        }
    });
    
    dom.presetNormal.addEventListener('click', () => applyPreset(1.0, 1.0, 1.0, 0.0, 120, 120, 120, 60.0));
    dom.presetUnbalance.addEventListener('click', () => applyPreset(3.5, 1.0, 1.0, 1.5, 120, 120, 120, 60.0));
    dom.presetAg.addEventListener('click', () => applyPreset(6.0, 1.0, 1.0, 5.0, 120, 120, 120, 60.0));
    dom.presetBc.addEventListener('click', () => applyPreset(1.0, 8.0, 8.0, 0.0, 120, 120, 120, 60.0));
    dom.preset3p.addEventListener('click', () => applyPreset(12.0, 12.0, 12.0, 0.0, 120, 120, 120, 60.0));
    dom.presetFreqUnder.addEventListener('click', () => applyPreset(1.0, 1.0, 1.0, 0.0, 120, 120, 120, 56.5));
    dom.presetVoltOver.addEventListener('click', () => applyPreset(1.0, 1.0, 1.0, 0.0, 155, 155, 155, 60.0));
    dom.presetArc.addEventListener('click', () => {
        applyPreset(2.0, 2.0, 2.0, 0.0, 120, 120, 120, 60.0);
        dom.chkAf1.checked = true;
        state.arcLightSensors.af1 = true;
        addEvent("ARC LIGHT INPUT AF1 FORCED", "WARNING");
    });
    
    dom.btnTargetReset.addEventListener('click', () => {
        if (state.targets.trip) {
            state.targets.trip = false;
            state.targets.instOc = false;
            state.targets.phaseOc = false;
            state.targets.gndOc = false;
            state.targets.negSeqOc = false;
            state.targets.ouFreq = false;
            state.targets.brkrFail = false;
            
            state.latchBits.lt01 = false;
            state.latchBits.lt02 = false;
            state.latchBits.lt03 = false;
            state.latchBits.lt04 = false;
            
            addEvent("TARGETS RESET");
        }
        updateUI();
    });
    
    dom.btnTargetReset.addEventListener('mousedown', () => {
        state.lampTestTimeout = setTimeout(() => setAllLEDs(true), 1000);
    });
    dom.btnTargetReset.addEventListener('mouseup', () => {
        clearTimeout(state.lampTestTimeout);
        updateUI();
    });
    
    const toggleAux = (key, topLed, botLed) => {
        state.auxStates[key] = !state.auxStates[key];
        addEvent(`OPERATOR BUTTON ${key.toUpperCase()} PRESSED: ${state.auxStates[key] ? 'ON' : 'OFF'}`);
        topLed.classList.toggle('active', state.auxStates[key]);
        botLed.classList.toggle('active', !state.auxStates[key]);
    };
    
    dom.btnOpAux1.addEventListener('click', () => toggleAux('aux1', dom.ledAux1Top, dom.ledAux1Bot));
    dom.btnOpAux2.addEventListener('click', () => toggleAux('aux2', dom.ledAux2Top, dom.ledAux2Bot));
    dom.btnOpAux3.addEventListener('click', () => toggleAux('aux3', dom.ledAux3Top, dom.ledAux3Bot));
    dom.btnOpAux4.addEventListener('click', () => toggleAux('aux4', dom.ledAux4Top, dom.ledAux4Bot));
    dom.btnOpAux.addEventListener('click', () => toggleAux('aux', dom.ledAuxTop, dom.ledAuxBot));
    
    dom.btnOpLock.addEventListener('mousedown', (e) => {
        state.lockPressStart = Date.now();
        state.lockPressing = true;
        dom.ledLockTop.classList.add('flash-amber');
        state.lockPressTimer = setTimeout(() => {
            if (state.lockPressing) {
                state.breakerLocked = !state.breakerLocked;
                addEvent(`LOCK FUNCTION ${state.breakerLocked ? 'ENGAGED' : 'DISENGAGED'}`);
                dom.ledLockTop.classList.remove('flash-amber');
                updateUI();
                state.lockPressing = false;
            }
        }, 3000);
    });
    
    const cancelLockPress = () => {
        if (state.lockPressing) {
            clearTimeout(state.lockPressTimer);
            dom.ledLockTop.classList.remove('flash-amber');
            state.lockPressing = false;
            updateUI();
        }
    };
    dom.btnOpLock.addEventListener('mouseup', cancelLockPress);
    dom.btnOpLock.addEventListener('mouseleave', cancelLockPress);
    
    dom.btnOpClose.addEventListener('click', () => {
        if (state.breakerClosed) return;
        if (state.breakerLocked) {
            showToast("CLOSE BLOCKED: LOCKED", "WARNING");
            return;
        }
        if (Math.abs(state.syncAngle) > (state.settings["25ang"] || 20.0)) {
            showToast("CLOSE BLOCKED: SYNC FAIL", "WARNING");
            return;
        }
        
        const closeDelay = state.settings["sv03pu"] || 0.0;
        if (closeDelay > 0 && !state.breakerClosePending) {
            state.breakerClosePending = true;
            dom.ledCloseBot.classList.add('flash-green');
            addEvent(`PENDING CLOSE TRIGGERED (DELAY ${closeDelay}s)`, "INFO");
            
            state.closeTimeout = setTimeout(() => {
                state.breakerClosed = true;
                state.breakerClosePending = false;
                state.recloserState = "RESET";
                state.recloseShot = 0;
                dom.ledCloseBot.classList.remove('flash-green');
                addEvent("BREAKER CLOSED VIA PANEL BUTTON", "OK");
                updateUI();
            }, closeDelay * 1000);
        } else if (state.breakerClosePending) {
            clearTimeout(state.closeTimeout);
            state.breakerClosePending = false;
            dom.ledCloseBot.classList.remove('flash-green');
            addEvent("PENDING CLOSE ABORTED BY OPERATOR", "WARNING");
            updateUI();
        } else {
            state.breakerClosed = true;
            state.recloserState = "RESET";
            state.recloseShot = 0;
            addEvent("BREAKER CLOSED VIA PANEL BUTTON", "OK");
            updateUI();
        }
    });
    
    dom.btnOpTrip.addEventListener('click', () => {
        if (!state.breakerClosed) return;
        
        const tripDelay = state.settings["sv04pu"] || 0.0;
        if (tripDelay > 0 && !state.breakerTripPending) {
            state.breakerTripPending = true;
            dom.ledTripBot.classList.add('flash-red');
            addEvent(`PENDING TRIP TRIGGERED (DELAY ${tripDelay}s)`, "INFO");
            
            state.tripTimeout = setTimeout(() => {
                state.breakerClosed = false;
                state.breakerTripPending = false;
                state.recloserState = "LOCKOUT";
                dom.ledTripBot.classList.remove('flash-red');
                addEvent("BREAKER TRIPPED VIA PANEL BUTTON", "TRIP");
                updateUI();
            }, tripDelay * 1000);
        } else if (state.breakerTripPending) {
            clearTimeout(state.tripTimeout);
            state.breakerTripPending = false;
            dom.ledTripBot.classList.remove('flash-red');
            addEvent("PENDING TRIP ABORTED BY OPERATOR", "WARNING");
            updateUI();
        } else {
            state.breakerClosed = false;
            state.recloserState = "LOCKOUT";
            addEvent("BREAKER TRIPPED VIA PANEL BUTTON", "TRIP");
            updateUI();
        }
    });
    
    dom.btnSaveSettings.addEventListener('click', () => {
        saveToLocalStorage();
    });
    
    dom.btnResetSettings.addEventListener('click', () => {
        if (confirm("Are you sure you want to reset active group settings to system defaults?")) {
            const defaults = {
                "50p1p": 5.0, "50p2p": 8.0, "50p3p": 10.0, "50p4p": 12.0,
                "51p1p": 2.0, "51p1td": 1.0, "50g1p": 3.0, "50g2p": 5.0,
                "51g1p": 1.5, "51g1td": 1.0, "50n1p": 4.0, "50q1p": 2.0,
                "27p1p": 90.0, "27p2p": 80.0, "59p1p": 135.0, "59p2p": 145.0,
                "59q1p": 40.0, "81u1p": 57.5, "81o1p": 62.0, "81r1p": 2.0,
                "25ang": 20.0, "25vdiff": 10.0, "32p1p": -0.5, "49t": 85.0,
                "49wdgt": 115.0, "87lt": 100.0, "50paf": 1.5, "79shots": 1,
                "79rst": 30, "selogic_trip": "51P1T OR 50P1 OR 50G1 OR 50Q1 OR 50PAF OR 49T",
                "selogic_out101": "TRIP", "t01_led": "51P1", "t02_led": "50P1",
                "t03_led": "50G1", "t04_led": "TRIP", "t05_led": "52A", "t06_led": "25"
            };
            Object.assign(state.settings, defaults);
            fillSettingsInputs();
            updateSettingsExportText();
            showToast("Settings reset to defaults!", "INFO");
            playKeyClick();
            updateUI();
        }
    });
    
    dom.groupSelect.addEventListener('change', (e) => {
        state.currentGroup = e.target.value;
        state.settings = state.settingsGroup[state.currentGroup];
        fillSettingsInputs();
        updateSettingsExportText();
        addEvent(`SETTINGS GROUP PROFILE SWITCHED TO ${state.currentGroup}`);
        updateUI();
    });
    
    dom.btnAcseleratorCopy.addEventListener('click', () => {
        dom.acseleratorExportArea.select();
        document.execCommand('copy');
        showToast("Settings Copied!", "INFO");
    });
    
    dom.btnAcseleratorUpload.addEventListener('click', () => {
        importAcseleratorSettings();
    });
    
    dom.btnTestsetRun.addEventListener('click', () => {
        runVirtualTest();
    });
    dom.btnTestsetStop.addEventListener('click', () => {
        stopVirtualTest(false);
    });
    
    dom.terminalCmdInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const cmd = dom.terminalCmdInput.value;
            dom.terminalCmdInput.value = "";
            handleTerminalCommand(cmd);
        }
    });
    
    initPracticeListeners();
    initNewFeaturesListeners();
    setupTouchscreenNavigation();
}

function initNewFeaturesListeners() {
    // 1. Interactive Mimic switches
    const disc = document.getElementById('mimic-disconnector');
    if (disc) {
        disc.addEventListener('click', () => {
            state.disconnectorClosed = !state.disconnectorClosed;
            playKeyClick();
            updateLiveMetrics();
        });
    }
    const gnd = document.getElementById('mimic-ground-switch');
    if (gnd) {
        gnd.addEventListener('click', () => {
            state.groundSwitchClosed = !state.groundSwitchClosed;
            playKeyClick();
            updateLiveMetrics();
        });
    }

    // 2. SELogic block builder
    const builderChips = document.querySelectorAll('.builder-chip');
    const builderOutput = document.getElementById('selogic-builder-output');
    builderChips.forEach(chip => {
        chip.addEventListener('click', () => {
            playKeyClick();
            const val = chip.getAttribute('data-val') || chip.innerText;
            const currentVal = builderOutput.value.trim();
            if (currentVal === "") {
                builderOutput.value = val;
            } else {
                if (val === "(" || val === ")") {
                    builderOutput.value = currentVal + val;
                } else if (currentVal.endsWith("(")) {
                    builderOutput.value = currentVal + val;
                } else {
                    builderOutput.value = currentVal + " " + val;
                }
            }
        });
    });

    const builderClear = document.getElementById('btn-builder-clear');
    if (builderClear) {
        builderClear.addEventListener('click', () => {
            playKeyClick();
            builderOutput.value = "";
        });
    }

    const builderSave = document.getElementById('btn-builder-save');
    if (builderSave) {
        builderSave.addEventListener('click', () => {
            playKeyClick();
            const targetSelect = document.getElementById('selogic-builder-target');
            if (!targetSelect) return;
            const targetKey = targetSelect.value;
            const formula = builderOutput.value.trim();
            
            if (!formula) {
                showToast("Please build an equation first", "WARNING");
                return;
            }
            
            let targetDomInput = null;
            if (targetKey === "selogic_trip") targetDomInput = dom.setLogicTrip;
            else if (targetKey === "selogic_out101") targetDomInput = dom.setLogicOut101;
            else if (targetKey === "t01_led") targetDomInput = dom.setLedT1;
            else if (targetKey === "t02_led") targetDomInput = dom.setLedT2;
            
            if (targetDomInput) {
                targetDomInput.value = formula;
                state.settings[targetKey] = formula;
                saveToLocalStorage();
                showToast(`Saved compiled logic to ${targetKey.toUpperCase()}`, "INFO");
            }
        });
    }

    // 3. Waveform Harmonics range slider changes
    if (dom.inputHarmonic3) {
        dom.inputHarmonic3.addEventListener('input', () => {
            const val = parseFloat(dom.inputHarmonic3.value);
            if (dom.valHarmonic3) dom.valHarmonic3.innerText = val.toFixed(1);
            drawOscillography();
        });
    }
    if (dom.inputHarmonic5) {
        dom.inputHarmonic5.addEventListener('input', () => {
            const val = parseFloat(dom.inputHarmonic5.value);
            if (dom.valHarmonic5) dom.valHarmonic5.innerText = val.toFixed(1);
            drawOscillography();
        });
    }
}

function applyPreset(ia, ib, ic, ig, va, vb, vc, freq) {
    if (state.testset.active) {
        showToast("Test set running", "WARNING");
        return;
    }
    state.currents.ia = ia;
    state.currents.ib = ib;
    state.currents.ic = ic;
    state.currents.ig = ig;
    state.voltages.va = va;
    state.voltages.vb = vb;
    state.voltages.vc = vc;
    state.frequency = freq;
    
    dom.inputIa.value = ia;
    dom.inputIb.value = ib;
    dom.inputIc.value = ic;
    dom.inputIg.value = ig;
    dom.inputVa.value = va;
    dom.inputVb.value = vb;
    dom.inputVc.value = vc;
    dom.inputFreq.value = freq;
    
    updateInjectorLabels();
    addEvent(`PRESET STATE INJECTED: Ia=${ia}A Freq=${freq}Hz`);
    updateUI();
}

function updateInjectorLabels() {
    dom.valIa.innerText = state.currents.ia.toFixed(2);
    dom.valIb.innerText = state.currents.ib.toFixed(2);
    dom.valIc.innerText = state.currents.ic.toFixed(2);
    dom.valIg.innerText = state.currents.ig.toFixed(2);
    dom.valVa.innerText = state.voltages.va.toFixed(1);
    dom.valVb.innerText = state.voltages.vb.toFixed(1);
    dom.valVc.innerText = state.voltages.vc.toFixed(1);
    dom.valFreq.innerText = state.frequency.toFixed(1);
}

function updateInjectorsFromForm() {
    state.currents.ia = parseFloat(dom.inputIa.value) || 0;
    state.currents.ib = parseFloat(dom.inputIb.value) || 0;
    state.currents.ic = parseFloat(dom.inputIc.value) || 0;
    state.currents.ig = parseFloat(dom.inputIg.value) || 0;
    state.voltages.va = parseFloat(dom.inputVa.value) || 0;
    state.voltages.vb = parseFloat(dom.inputVb.value) || 0;
    state.voltages.vc = parseFloat(dom.inputVc.value) || 0;
    state.frequency = parseFloat(dom.inputFreq.value) || 60.0;
    
    updateInjectorLabels();
    updateUI();
}

// Terminal helpers
function appendTerminalLine(text) {
    const line = document.createElement('div');
    line.innerText = text;
    dom.terminalHistory.appendChild(line);
}

function scrollTerminal() {
    dom.terminalHistory.scrollTop = dom.terminalHistory.scrollHeight;
}

// ----------------------------------------------------
// TERMINAL INTERPRETER AND COMMAND PROCESSOR
// ----------------------------------------------------
function handleTerminalCommand(cmdString) {
    appendTerminalLine(`=>> ${cmdString}`);
    
    const tokens = cmdString.trim().split(/\s+/);
    const cmd = tokens[0].toUpperCase();
    const arg1 = tokens[1];
    const arg2 = tokens[2];
    const arg3 = tokens[3];
    
    if (state.term.waitingForPassword) {
        state.term.waitingForPassword = false;
        if (cmdString.toUpperCase() === "OTTER" || cmdString === "2") {
            state.term.accessLevel = 2;
            appendTerminalLine("Access Level 2 Granted.\n");
        } else {
            appendTerminalLine("Access Denied.\n");
        }
        scrollTerminal();
        return;
    }
    
    switch (cmd) {
        case "ACCESS":
        case "ACC":
            if (arg1 === "2") {
                state.term.waitingForPassword = true;
                appendTerminalLine("ENTER PASSWORD:");
            } else if (arg1 === "1" || !arg1) {
                state.term.accessLevel = 1;
                appendTerminalLine("Access Level 1 Active.\n");
            } else {
                appendTerminalLine("Usage: ACC [1|2]\n");
            }
            break;
            
        case "HELP":
            appendTerminalLine("Available Serial Terminal Commands:");
            appendTerminalLine("  ACC [1|2]                - Change access level");
            appendTerminalLine("  MET [P|D|T]              - View meter data (Fundamental, Power, Demand, RTD)");
            appendTerminalLine("  SHOW <param>             - Display parameter setting");
            appendTerminalLine("  SET <param> <val>        - Set parameter value (Access Lvl 2 required)");
            appendTerminalLine("  SET D DATE mm/dd/yy      - Change dates");
            appendTerminalLine("  SET T TIME hh:mm:ss      - Change time");
            appendTerminalLine("  STATUS                   - Display diagnostic relay health reports");
            appendTerminalLine("  SER                      - Print sequential events log");
            appendTerminalLine("  HIS                      - View historical summary of event lines");
            appendTerminalLine("  TAR                      - View active targets");
            appendTerminalLine("  TAR R                    - Reset active target latches");
            appendTerminalLine("  CAL                      - Display self-calibration gain factors");
            appendTerminalLine("  REBOOT                   - Trigger relay self-test power cycle");
            appendTerminalLine("  OPEN / CLOSE             - Manual breaker control (Access Lvl 2 required)");
            appendTerminalLine("  2X16 / TOUCH             - Switch physical visual bezel display mode");
            appendTerminalLine("  EXIT                     - Log out and restore defaults\n");
            break;
            
        case "MET":
            if (arg1 && arg1.toUpperCase() === "P") {
                const ia = state.currents.ia * (state.ctPolarityMismatch ? -1.0 : 1.0);
                const power = (Math.abs(ia) + state.currents.ib + state.currents.ic) * state.voltages.va * 0.95 / 1000;
                appendTerminalLine("--- THREE-PHASE ACTIVE / REACTIVE POWER ---");
                appendTerminalLine(`  ACTIVE POWER  : ${power.toFixed(3)} kW`);
                appendTerminalLine(`  REACTIVE POWER: ${(power * 0.312).toFixed(3)} kVAR`);
                appendTerminalLine(`  APPARENT POWER: ${(power / 0.95).toFixed(3)} kVA`);
                appendTerminalLine("  POWER FACTOR  : 0.95 LAG\n");
            } else if (arg1 && arg1.toUpperCase() === "D") {
                appendTerminalLine("--- CURRENT PEAK DEMANDS ---");
                appendTerminalLine(`  Phase A Demand: ${(state.currents.ia * 1.25).toFixed(2)} A`);
                appendTerminalLine(`  Phase B Demand: ${(state.currents.ib * 1.25).toFixed(2)} A`);
                appendTerminalLine(`  Phase C Demand: ${(state.currents.ic * 1.25).toFixed(2)} A`);
                appendTerminalLine(`  Ground Demand : ${(state.currents.ig * 1.25).toFixed(2)} A\n`);
            } else if (arg1 && arg1.toUpperCase() === "T") {
                appendTerminalLine("--- RTD THERMAL RESISTANCE CHANNEL DATA ---");
                appendTerminalLine(`  RTD 1 Bearing : ${state.rtd.bearing.toFixed(1)} C (Status: ${state.rtd.faultStatus})`);
                appendTerminalLine(`  RTD 2 Winding : ${state.rtd.winding.toFixed(1)} C (Status: ${state.rtd.faultStatus})`);
                appendTerminalLine(`  RTD 3 Ambient : ${state.rtd.ambient.toFixed(1)} C (Status: ${state.rtd.faultStatus})`);
                appendTerminalLine(`  RTD 4 Other   : ${state.rtd.other.toFixed(1)} C (Status: ${state.rtd.faultStatus})\n`);
            } else {
                appendTerminalLine("--- TABULAR ELECTRICAL QUANTITIES ---");
                appendTerminalLine(`  Ia: ${state.currents.ia.toFixed(2)} A  |  Va: ${state.voltages.va.toFixed(1)} V`);
                appendTerminalLine(`  Ib: ${state.currents.ib.toFixed(2)} A  |  Vb: ${state.voltages.vb.toFixed(1)} V`);
                appendTerminalLine(`  Ic: ${state.currents.ic.toFixed(2)} A  |  Vc: ${state.voltages.vc.toFixed(1)} V`);
                appendTerminalLine(`  Ig: ${state.currents.ig.toFixed(2)} A  |  Vs: ${state.voltages.vs.toFixed(1)} V`);
                appendTerminalLine(`  Freq: ${state.frequency.toFixed(2)} Hz |  Polarity: ${state.ctPolarityMismatch ? 'REVERSED' : 'NORMAL'}\n`);
            }
            break;
            
        case "SHOW":
            if (!arg1) {
                appendTerminalLine("Usage: SHOW <parameter>\n");
            } else {
                const param = arg1.toLowerCase();
                if (state.settings[param] !== undefined) {
                    appendTerminalLine(`${arg1.toUpperCase()} = ${state.settings[param]}\n`);
                } else {
                    appendTerminalLine(`Error: Parameter ${arg1} not recognized.\n`);
                }
            }
            break;
            
        case "SET":
            if (state.term.accessLevel < 2) {
                appendTerminalLine("Access Level 2 required. Type 'ACC 2' to login.\n");
                break;
            }
            if (!arg1 || !arg2) {
                appendTerminalLine("Usage: SET <parameter> <value>\n");
                break;
            }
            
            if (arg1.toUpperCase() === "D" && arg2.toUpperCase() === "DATE") {
                if (!arg3) {
                    appendTerminalLine("Usage: SET D DATE mm/dd/yy\n");
                } else {
                    state.dateString = arg3;
                    appendTerminalLine(`Date changed to ${arg3}\n`);
                    addEvent("DATE SET VIA SERIAL COMMAND: " + arg3);
                }
                break;
            }
            if (arg1.toUpperCase() === "T" && arg2.toUpperCase() === "TIME") {
                if (!arg3) {
                    appendTerminalLine("Usage: SET T TIME hh:mm:ss\n");
                } else {
                    state.timeString = arg3;
                    appendTerminalLine(`Time changed to ${arg3}\n`);
                    addEvent("TIME SET VIA SERIAL COMMAND: " + arg3);
                }
                break;
            }
            
            const paramKey = arg1.toLowerCase();
            if (state.settings[paramKey] !== undefined) {
                let parsedVal = arg2;
                if (!isNaN(arg2)) {
                    parsedVal = parseFloat(arg2);
                }
                state.settings[paramKey] = parsedVal;
                localStorage.setItem('sel_settings_static', JSON.stringify(state.settingsGroup));
                fillSettingsInputs();
                updateSettingsExportText();
                updateUI();
                appendTerminalLine(`${arg1.toUpperCase()} successfully changed to ${arg2}\n`);
                addEvent(`SETTINGS PARAM ${arg1.toUpperCase()} CHANGED TO ${arg2} VIA SERIAL`);
            } else {
                appendTerminalLine(`Error: Parameter ${arg1} not recognized.\n`);
            }
            break;
            
        case "STATUS":
            appendTerminalLine("--- INTERNAL HARDWARE DIAGNOSTICS STATUS ---");
            appendTerminalLine(`  Internal Temperature: 35.8 C (Limit: 85 C)`);
            appendTerminalLine(`  Station Battery DC  : ${state.dcBattery.toFixed(1)} V`);
            appendTerminalLine(`  Battery Ripple AC   : ${state.batteryRipple.toFixed(2)} V`);
            const statusStr = state.diagnosticFailure ? `FAILED (${state.diagnosticFailure === 'RAM_FAIL' ? 'ERR 0001 RAM FAIL' : 'ERR 0002 A/D FAIL'})` : 'PASSED';
            appendTerminalLine(`  Hardware Self-Tests : ${statusStr}`);
            appendTerminalLine(`  Active Warning Alarm: ${state.warningState ? state.warningState.toUpperCase() : 'NONE'}\n`);
            break;
            
        case "SER":
            appendTerminalLine("--- SEQUENTIAL EVENTS RECORDER LOG ---");
            if (state.events.length === 0) {
                appendTerminalLine("  No events logged.");
            } else {
                state.events.slice(0, 10).forEach((evt, idx) => {
                    appendTerminalLine(`  ${idx+1}: ${evt.timestamp} - ${evt.description} [${evt.state}]`);
                });
            }
            appendTerminalLine("");
            break;
            
        case "HIS":
            appendTerminalLine("--- EVENT SUMMARY HISTORY ---");
            if (state.events.length === 0) {
                appendTerminalLine("  No events logged.");
            } else {
                let count = 0;
                state.events.forEach(evt => {
                    if (evt.state === 'TRIP' && count < 5) {
                        const distStr = state.faultDistance ? ` (Fault Locator: ${state.faultDistance} miles)` : "";
                        appendTerminalLine(`  ${evt.timestamp} - TRIP caused by: ${evt.description}${distStr}`);
                        count++;
                    }
                });
                if (count === 0) appendTerminalLine("  No trip events logged in memory.");
            }
            appendTerminalLine("");
            break;
            
        case "TAR":
            if (arg1 && arg1.toUpperCase() === "R") {
                state.targets.trip = false;
                state.targets.instOc = false;
                state.targets.phaseOc = false;
                state.targets.gndOc = false;
                state.targets.negSeqOc = false;
                state.targets.ouFreq = false;
                state.targets.brkrFail = false;
                state.latchBits.lt01 = false;
                state.latchBits.lt02 = false;
                state.latchBits.lt03 = false;
                state.latchBits.lt04 = false;
                updateUI();
                appendTerminalLine("Target LED latches successfully cleared.\n");
                addEvent("TARGETS RESET VIA TERMINAL");
            } else {
                appendTerminalLine("--- ACTIVE LOGICAL TARGET STATES ---");
                appendTerminalLine(`  TRIP FLAG: ${state.targets.trip}`);
                appendTerminalLine(`  INST OC  : ${state.targets.instOc}`);
                appendTerminalLine(`  PHASE OC : ${state.targets.phaseOc}`);
                appendTerminalLine(`  GROUND OC: ${state.targets.gndOc}`);
                appendTerminalLine(`  UNBALANCE: ${state.targets.negSeqOc}`);
                appendTerminalLine(`  FREQUENCY: ${state.targets.ouFreq}`);
                appendTerminalLine(`  BRK FAIL : ${state.targets.brkrFail}\n`);
            }
            break;
            
        case "CAL":
            appendTerminalLine("--- SELF-CALIBRATION OFFSET CONSTANTS ---");
            appendTerminalLine(`  Phase A Gain  : ${state.calibration.iaGain}`);
            appendTerminalLine(`  Phase B Gain  : ${state.calibration.ibGain}`);
            appendTerminalLine(`  Phase C Gain  : ${state.calibration.icGain}`);
            appendTerminalLine(`  Voltage A Gain: ${state.calibration.vaGain}`);
            appendTerminalLine(`  Temp Offset K : ${state.calibration.tempOffset} C\n`);
            break;
            
        case "REBOOT":
            bootRelay();
            break;

        case "GROUP":
            if (state.term.accessLevel < 2) {
                appendTerminalLine("Access Level 2 required. Type 'ACC 2' to login.\n");
                break;
            }
            if (!arg1 || arg1 < 1 || arg1 > 4) {
                appendTerminalLine("Usage: GROUP [1|2|3|4]\n");
            } else {
                state.currentGroup = arg1.toString();
                state.settings = state.settingsGroup[state.currentGroup];
                fillSettingsInputs();
                updateSettingsExportText();
                updateUI();
                appendTerminalLine(`Active Settings Group successfully changed to Group ${arg1}.\n`);
                addEvent(`SETTINGS GROUP CHANGED TO GROUP ${arg1} VIA SERIAL`, "OK");
            }
            break;
            
        case "OPEN":
            if (state.term.accessLevel < 2) {
                appendTerminalLine("Access Level 2 required. Type 'ACC 2' to login.\n");
                break;
            }
            playBreakerClick(true);
            state.breakerClosed = false;
            state.recloserState = "LOCKOUT";
            addEvent("BREAKER OPEN FROM SERIAL PORT F COMMAND", "WARNING");
            appendTerminalLine("OPEN command issued successfully. Breaker opened.\n");
            updateUI();
            break;
            
        case "CLOSE":
            if (state.term.accessLevel < 2) {
                appendTerminalLine("Access Level 2 required. Type 'ACC 2' to login.\n");
                break;
            }
            if (state.breakerLocked) {
                appendTerminalLine("Error: CLOSE BLOCKED - lock switch engaged.\n");
                break;
            }
            // Sync-check bypass (LB03)
            const vdiff_val = Math.abs(state.voltages.va - state.voltages.vs);
            const syncFail = vdiff_val > (state.settings["25vdiff"] || 10.0) || Math.abs(state.syncAngle) > (state.settings["25ang"] || 20.0);
            if (syncFail && !state.localBits.lb03) {
                appendTerminalLine("Error: CLOSE BLOCKED - synchronism check failure (25).\n");
                addEvent("BREAKER CLOSE BLOCKED BY SYNC-CHECK", "WARNING");
                break;
            }
            playBreakerClick(false);
            state.breakerClosed = true;
            state.recloserState = "RESET";
            state.recloseShot = 0;
            addEvent("BREAKER CLOSE FROM SERIAL PORT F COMMAND", "OK");
            appendTerminalLine("CLOSE command issued successfully. Breaker closed.\n");
            updateUI();
            break;
            
        case "2X16":
            dom.btnLcdMode.click();
            appendTerminalLine("Display switched to Standard 2x16 Character LCD.\n");
            break;
            
        case "TOUCH":
            dom.btnTouchMode.click();
            appendTerminalLine("Display switched to 5\" Color Touchscreen HMI.\n");
            break;
            
        case "TIM":
            appendTerminalLine(`System Clock: ${state.dateString} ${state.timeString}\n`);
            break;
            
        case "EXIT":
            state.term.accessLevel = 0;
            appendTerminalLine("Logged out. Session terminated.\n");
            break;
            
        default:
            appendTerminalLine(`Error: Command '${cmd}' not recognized. Type HELP for assistance.\n`);
            break;
    }
    scrollTerminal();
}

// ----------------------------------------------------
// TOUCHSCREEN DIRECTORY NAVIGATION
// ----------------------------------------------------
function setupTouchscreenNavigation() {
    const appCards = document.querySelectorAll('.ts-app-card');
    appCards.forEach(card => {
        card.addEventListener('click', () => {
            const target = card.getAttribute('data-target');
            if (target) {
                navigateTouchscreen(target);
            }
        });
    });
    
    const btnRotateToggle = document.getElementById('ts-btn-toggle-rotate');
    if (btnRotateToggle) {
        btnRotateToggle.addEventListener('click', () => {
            state.rotatingDisplayEnabled = !state.rotatingDisplayEnabled;
            addEvent(`ROTATING SCREEN DISPLAY: ${state.rotatingDisplayEnabled ? 'ACTIVE' : 'INACTIVE'}`);
            btnRotateToggle.classList.toggle('active', state.rotatingDisplayEnabled);
            showToast(`Rotating display: ${state.rotatingDisplayEnabled ? 'ON' : 'OFF'}`, "INFO");
            
            if (state.rotatingDisplayEnabled) {
                startRotatingScreens();
            } else {
                clearInterval(state.rotatingTimer);
            }
        });
    }
    
    dom.btnTsHome.addEventListener('click', () => {
        state.tsNavStack = ["ts-screen-home"];
        showActiveTouchTab("ts-screen-home");
    });
    
    dom.btnTsBack.addEventListener('click', () => {
        if (state.tsNavStack.length > 1) {
            state.tsNavStack.pop();
            const prev = state.tsNavStack[state.tsNavStack.length - 1];
            showActiveTouchTab(prev);
        }
    });
    
    dom.btnTsUp.addEventListener('click', () => {
        dom.touchContentPane.scrollTop -= 50;
    });
    dom.btnTsDown.addEventListener('click', () => {
        dom.touchContentPane.scrollTop += 50;
    });
    dom.btnTsReset.addEventListener('click', () => {
        dom.btnTargetReset.click();
    });
    dom.btnTsTrigger.addEventListener('click', () => {
        addEvent("MANUAL OSCILLOGRAPHY RECORDED", "OK");
        showToast("COMTRADE Osc Record Saved", "INFO");
        drawOscillography();
    });
    
    dom.btnTsLoginSubmit.addEventListener('click', () => {
        const pwd = dom.tsPwdInput.value;
        dom.tsPwdInput.value = "";
        
        if (pwd === "2" || pwd.toUpperCase() === "OTTER") {
            state.lcd.authorized = true;
            state.term.accessLevel = 2;
            dom.accIndicator.innerText = "ACC 2";
            dom.accIndicator.style.backgroundColor = "#10b981";
            addEvent("ACC LEVEL 2 LOGIN SUCCESSFUL", "OK");
            showToast("Access Level 2 Granted", "INFO");
            navigateTouchscreen("ts-screen-home");
        } else {
            addEvent("ACC LOGIN ATTEMPT FAILED", "WARNING");
            showToast("Invalid Credentials", "TRIP");
        }
    });
    
    dom.btnTsLogout.addEventListener('click', () => {
        state.lcd.authorized = false;
        state.term.accessLevel = 0;
        dom.accIndicator.innerText = "ACC";
        dom.accIndicator.style.backgroundColor = "#334155";
        addEvent("ACC LOGOUT COMPLETED");
        showToast("Logged out successfully", "INFO");
        navigateTouchscreen("ts-screen-home");
    });
    
    dom.btnTsSaveActive.addEventListener('click', () => {
        state.settings["50p1p"] = parseFloat(dom.tsSet50p1p.value);
        state.settings["51p1p"] = parseFloat(dom.tsSet51p1p.value);
        state.settings["51p1td"] = parseFloat(dom.tsSet51p1td.value);
        state.settings["50g1p"] = parseFloat(dom.tsSet50g1p.value);
        state.settings["50q1p"] = parseFloat(dom.tsSet50q1p.value);
        state.settings["27p1p"] = parseFloat(dom.tsSet27p1p.value);
        state.settings["59p1p"] = parseFloat(dom.tsSet59p1p.value);
        state.settings["81u1p"] = parseFloat(dom.tsSet81u1p.value);
        
        localStorage.setItem('sel_settings_static', JSON.stringify(state.settingsGroup));
        fillSettingsInputs();
        updateSettingsExportText();
        addEvent("GROUP SETTINGS SAVED VIA HMI TOUCH", "OK");
        showToast(t("Settings Saved"), "INFO");
    });
    
    dom.btnTsSaveGlobal.addEventListener('click', () => {
        state.ctr = parseInt(dom.tsSetCtr.value);
        state.ctrn = parseInt(dom.tsSetCtrn.value);
        state.ptr = parseInt(dom.tsSetPtr.value);
        state.pts = parseInt(dom.tsSetPts.value);
        state.connVolt = dom.tsSetConn.value;
        state.phRot = dom.tsSetRot.value;
        
        dom.inputCtr.value = state.ctr;
        dom.inputCtrn.value = state.ctrn;
        dom.inputPtr.value = state.ptr;
        dom.inputPts.value = state.pts;
        dom.inputConnVolt.value = state.connVolt;
        dom.inputPhRot.value = state.phRot;
        
        dom.valCtr.innerText = state.ctr;
        dom.valCtrn.innerText = state.ctrn;
        dom.valPtr.innerText = state.ptr;
        dom.valPts.innerText = state.pts;
        
        addEvent("GLOBAL CONNECTION RATIOS SAVED", "OK");
        showToast(t("Settings Saved"), "INFO");
    });
    
    dom.btnTsSavePort.addEventListener('click', () => {
        state.modbusId = parseInt(dom.tsSetModbusId.value);
        state.dnpAddr = parseInt(dom.tsSetDnpAddr.value);
        state.baud = parseInt(dom.tsSetBaud.value);
        
        addEvent("COMMUNICATION SERIAL PORTS SAVED", "OK");
        showToast(t("Settings Saved"), "INFO");
    });
    
    dom.tsSettingsGroupSelect.addEventListener('change', (e) => {
        state.currentGroup = e.target.value;
        state.settings = state.settingsGroup[state.currentGroup];
        fillSettingsInputs();
        updateSettingsExportText();
        addEvent(`TOUCH GROUP SWITCHED TO ${state.currentGroup}`);
        updateUI();
    });
}

function navigateTouchscreen(tabId) {
    if (state.tsNavStack[state.tsNavStack.length - 1] !== tabId) {
        state.tsNavStack.push(tabId);
    }
    showActiveTouchTab(tabId);
}

function showActiveTouchTab(tabId) {
    const tabs = document.querySelectorAll('.ts-tab-content');
    tabs.forEach(tab => {
        tab.classList.add('hidden');
    });
    
    const activeTab = document.getElementById(tabId);
    if (activeTab) {
        activeTab.classList.remove('hidden');
    }
    
    const titleMap = {
        "ts-screen-home": "Home",
        "ts-folder-meter": "Meter Applications",
        "ts-folder-monitor": "Monitor Applications",
        "ts-folder-reports": "Reports Applications",
        "ts-folder-control": "Control Applications",
        "ts-folder-settings": "Settings Configurations",
        "ts-folder-deviceinfo": "Device Info Applications",
        "ts-screen-access": "Security Access Lvl",
        "ts-app-mimic": "Single-Line Mimic Diagram",
        "ts-app-meter-fundamental": "Fundamental Meter Data",
        "ts-app-meter-rms": "RMS Measurements",
        "ts-app-meter-thermal": "RTD Temperature Data",
        "ts-app-meter-demand": "Current Demands Summary",
        "ts-app-meter-energy": "Primary Energy Counters",
        "ts-app-meter-maxmin": "Max/Min Extremes",
        "ts-app-meter-analog": "Analog Auxiliary Scale",
        "ts-app-meter-math": "SELogic Math Status",
        "ts-app-meter-light": "Optical Arc Flash Intensity",
        "ts-app-meter-phasor": "Phasor Diagram View",
        "ts-app-monitor-breaker": "Breaker Operations & Wear",
        "ts-app-monitor-battery": "Station Battery Charger",
        "ts-app-monitor-rtd": "Thermal RTD Diagnostic Check",
        "ts-app-reports-ser": "Sequential Events Recorder",
        "ts-app-reports-summary": "Trip Summary Diagnostic",
        "ts-app-reports-waveforms": "Waveforms Recorder Oscillography",
        "ts-app-control-breaker": "Manual Breaker Controls",
        "ts-app-control-outputs": "Outputs Relay Contacts",
        "ts-app-control-localbits": "Local Control Switches",
        "ts-app-settings-group": "Group Active Settings",
        "ts-app-settings-global": "Global Connection Ratios",
        "ts-app-settings-port": "Port Communications Config",
        "ts-app-deviceinfo-status": "Internal Relay Diagnoses",
        "ts-app-deviceinfo-arcflash": "Optical Light Configurations",
        "ts-app-deviceinfo-messages": "Trip Alarms Logs"
    };
    
    dom.touchTitle.innerText = titleMap[tabId] ? t(titleMap[tabId]) : "Home";
}

function startRotatingScreens() {
    clearInterval(state.rotatingTimer);
    const rotatingScreens = [
        "ts-app-mimic",
        "ts-app-meter-fundamental",
        "ts-app-meter-rms",
        "ts-app-meter-thermal",
        "ts-app-monitor-breaker"
    ];
    
    state.rotatingTimer = setInterval(() => {
        state.rotatingIndex = (state.rotatingIndex + 1) % rotatingScreens.length;
        const target = rotatingScreens[state.rotatingIndex];
        navigateTouchscreen(target);
    }, 5000);
}

// ----------------------------------------------------
// PHASOR GRAPHICS & DRAWING
// ----------------------------------------------------
function drawPhasors() {
    const scaleI = 70 / 15;
    const scaleV = 80 / 180;
    
    const container = document.getElementById('phasor-vectors');
    if (!container) return;
    container.innerHTML = '';
    
    const drawVector = (mag, angleDeg, color, width, labelText) => {
        const angleRad = angleDeg * Math.PI / 180;
        const x = mag * Math.cos(angleRad);
        const y = -mag * Math.sin(angleRad);
        
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', '0');
        line.setAttribute('y1', '0');
        line.setAttribute('x2', x.toString());
        line.setAttribute('y2', y.toString());
        line.setAttribute('stroke', color);
        line.setAttribute('stroke-width', width.toString());
        
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', (x * 1.15).toString());
        text.setAttribute('y', (y * 1.15).toString());
        text.setAttribute('fill', color);
        text.setAttribute('font-size', '8px');
        text.setAttribute('text-anchor', 'middle');
        text.textContent = labelText;
        
        container.appendChild(line);
        container.appendChild(text);
    };
    
    // Voltages
    drawVector(state.voltages.va * scaleV, 0, '#3b82f6', 2, 'Va');
    drawVector(state.voltages.vb * scaleV, 240, '#fbbf24', 2, 'Vb');
    drawVector(state.voltages.vc * scaleV, 120, '#ec4899', 2, 'Vc');
    
    // Currents
    let iaAngle = 0.0;
    if (state.ctPolarityMismatch) iaAngle = 180.0;
    
    drawVector(state.currents.ia * scaleI, iaAngle, '#ef4444', 3, 'Ia');
    drawVector(state.currents.ib * scaleI, 240, '#10b981', 3, 'Ib');
    drawVector(state.currents.ic * scaleI, 120, '#a855f7', 3, 'Ic');
}

// ----------------------------------------------------
// OSCILLOGRAPHY SINE WAVE CANVAS WRITER
// ----------------------------------------------------
function drawOscillography() {
    const canvas = dom.oscCanvas;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, w, h);
    
    // Draw background grid lines
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
    }
    for (let y = 0; y < h; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    }
    
    const drawSine = (amplitude, offsetPhase, color, thickness) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = thickness;
        ctx.beginPath();
        
        const h3_scale = (dom.inputHarmonic3 ? parseFloat(dom.inputHarmonic3.value) || 0 : 0) / 100;
        const h5_scale = (dom.inputHarmonic5 ? parseFloat(dom.inputHarmonic5.value) || 0 : 0) / 100;
        const animOffset = state.waveAnimateOffset || 0;

        for (let x = 0; x < w; x++) {
            const rad = (x / w) * Math.PI * 8 + offsetPhase - animOffset;
            let yVal = Math.sin(rad) * amplitude * 12;
            
            yVal += Math.sin(rad * 3) * (amplitude * 12) * h3_scale;
            yVal += Math.sin(rad * 5) * (amplitude * 12) * h5_scale;
            
            const y = h / 2 + yVal;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    };
    
    const scale = state.breakerClosed ? 1.0 : 0.0;
    let iaAmp = state.currents.ia * scale;
    if (state.ctPolarityMismatch) iaAmp = -iaAmp; // Shift Phase A current sine by 180 degrees
    
    // Voltage sines
    drawSine(state.voltages.va * 0.15, 0, '#3b82f6', 1);
    drawSine(state.voltages.vb * 0.15, 240 * Math.PI/180, '#fbbf24', 1);
    drawSine(state.voltages.vc * 0.15, 120 * Math.PI/180, '#ec4899', 1);
    
    // Current sines
    drawSine(iaAmp, 0, '#ef4444', 2.5);
    drawSine(state.currents.ib * scale, 240 * Math.PI/180, '#10b981', 2.5);
    drawSine(state.currents.ic * scale, 120 * Math.PI/180, '#a855f7', 2.5);
}

function drawThermalTrend() {
    const canvas = document.getElementById('thermal-trend-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);
    
    // Draw grid lines
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < w; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
    }
    for (let y = 0; y < h; y += 15) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    }
    
    const history = state.rtd.tempHistory || [];
    if (history.length < 2) return;
    
    ctx.strokeStyle = "#38bdf8"; // Sky blue line
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    
    const step = w / 60; // Max 60 items
    for (let i = 0; i < history.length; i++) {
        const temp = history[i];
        const x = i * step;
        // Scale from 0 to 150 °C
        const y = h - (temp / 150) * h;
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.stroke();
    
    // Draw text label with current temp
    ctx.fillStyle = "#f8fafc";
    ctx.font = "8px sans-serif";
    ctx.fillText(state.rtd.winding.toFixed(1) + " °C", w - 40, 10);
}

// ----------------------------------------------------
// WEB AUDIO & COMTRADE EXPORT FUNCTIONS
// ----------------------------------------------------
function initAudio() {
    if (!state.audioContext) {
        state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (state.audioContext.state === 'suspended') {
        state.audioContext.resume();
    }
}

function playKeyClick() {
    if (!state.audioEnabled) return;
    initAudio();
    const ctx = state.audioContext;
    if (!ctx) return;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.04);
    
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
}

function playBreakerClick(isClose) {
    if (!state.audioEnabled) return;
    initAudio();
    const ctx = state.audioContext;
    if (!ctx) return;
    
    const time = ctx.currentTime;
    
    // Thump (Low frequency oscillator)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(isClose ? 65 : 48, time);
    osc1.frequency.exponentialRampToValueAtTime(8, time + 0.22);
    gain1.gain.setValueAtTime(0.4, time);
    gain1.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
    
    // Metallic spring noise
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(isClose ? 190 : 160, time);
    osc2.frequency.linearRampToValueAtTime(45, time + 0.12);
    gain2.gain.setValueAtTime(0.25, time);
    gain2.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    
    osc1.start(time);
    osc1.stop(time + 0.25);
    osc2.start(time);
    osc2.stop(time + 0.15);
}

function exportCOMTRADE() {
    const stationName = "SEL-751 DIGITAL TWIN";
    const deviceId = "RELAY_01";
    const year = 1999;
    
    const numAnalog = 6;
    const numDigital = 3;
    
    let cfg = `${stationName},${deviceId},${year}\r\n`;
    cfg += `${numAnalog + numDigital},${numAnalog}A,${numDigital}D\r\n`;
    
    cfg += `1,IA,A,Line,A,0.01,0.0,0.0,-2000,2000,100,5,S\r\n`;
    cfg += `2,IB,B,Line,A,0.01,0.0,0.0,-2000,2000,100,5,S\r\n`;
    cfg += `3,IC,C,Line,A,0.01,0.0,0.0,-2000,2000,100,5,S\r\n`;
    cfg += `4,VA,A,Line,V,0.1,0.0,0.0,-20000,20000,12000,120,S\r\n`;
    cfg += `5,VB,B,Line,V,0.1,0.0,0.0,-20000,20000,12000,120,S\r\n`;
    cfg += `6,VC,C,Line,V,0.1,0.0,0.0,-20000,20000,12000,120,S\r\n`;
    
    cfg += `1,TRIP,,Line,0\r\n`;
    cfg += `2,52A,,Line,1\r\n`;
    cfg += `3,51P1,,Line,0\r\n`;
    
    const freq = 60;
    cfg += `${freq}\r\n`;
    
    const sampleRate = 1920;
    const totalSamples = 160;
    cfg += `1\r\n`;
    cfg += `${sampleRate},${totalSamples}\r\n`;
    
    const d = new Date();
    const formattedDate = `${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getFullYear()}`;
    const formattedTime = `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}:${d.getSeconds().toString().padStart(2,'0')}.${d.getMilliseconds().toString().padStart(3,'0')}000`;
    
    cfg += `${formattedDate},${formattedTime}\r\n`;
    cfg += `${formattedDate},${formattedTime}\r\n`;
    cfg += `ASCII\r\n`;
    cfg += `1.0\r\n`;
    
    let dat = "";
    const dt = 1000000 / sampleRate;
    
    for (let i = 0; i < totalSamples; i++) {
        const t_us = Math.round(i * dt);
        const theta = (2 * Math.PI * freq * (i / sampleRate));
        
        let isFault = (i >= 40 && i < 100);
        let isTripped = (i >= 100);
        
        let iaMult = isFault ? 5.5 : (isTripped ? 0.0 : 1.0);
        let ibMult = isTripped ? 0.0 : 1.0;
        let icMult = isTripped ? 0.0 : 1.0;
        
        let vaMult = isFault ? 0.4 : 1.0;
        
        const va = Math.round(120 * vaMult * Math.sin(theta) / 0.1);
        const vb = Math.round(120 * Math.sin(theta - 2 * Math.PI / 3) / 0.1);
        const vc = Math.round(120 * Math.sin(theta - 4 * Math.PI / 3) / 0.1);
        
        const ia = Math.round(5 * iaMult * Math.sin(theta) / 0.01);
        const ib = Math.round(5 * ibMult * Math.sin(theta - 2 * Math.PI / 3) / 0.01);
        const ic = Math.round(5 * icMult * Math.sin(theta - 4 * Math.PI / 3) / 0.01);
        
        const tripVal = isTripped ? 1 : 0;
        const auxiliaryVal = isTripped ? 0 : 1;
        const overcurrentVal = isFault ? 1 : 0;
        
        dat += `${i+1},${t_us},${ia},${ib},${ic},${va},${vb},${vc},${tripVal},${auxiliaryVal},${overcurrentVal}\r\n`;
    }
    
    triggerDownload("SEL-751_RECORD.CFG", cfg);
    triggerDownload("SEL-751_RECORD.DAT", dat);
    showToast("COMTRADE Files Downloaded Successfully!", "INFO");
}

function triggerDownload(filename, text) {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// ----------------------------------------------------
// 30 PRACTICE SCENARIOS SYSTEM
// ----------------------------------------------------
const practiceScenarios = {
    "1": {
        title: "1. Phase Instantaneous Level 1 (50P1P)",
        desc: "Objective: Configure the Phase Instantaneous Level 1 pickup threshold (50P1P) to 6.5 A. This guarantees immediate isolation of severe close-in phase faults before any curves accumulate.",
        key: "50p1p",
        targetVal: 6.5,
        paramName: "50P1P",
        clue: "1. Click <strong>Initialize Grid States</strong> below.<br>2. Switch to the <strong>QuickSet Logic</strong> tab above.<br>3. Locate the <strong>50P1P (Phase Inst Pickup 1)</strong> field and change its value to <strong>6.5</strong>.<br>4. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {
            dom.inputIa.value = 3.5;
            updateInjectorsFromForm();
        }
    },
    "2": {
        title: "2. Phase Time Overcurrent (51P1P)",
        desc: "Objective: Set the Phase Time Overcurrent pickup threshold (51P1P) to 2.5 A to monitor steady-state current overload and run inverse curve coordination.",
        key: "51p1p",
        targetVal: 2.5,
        paramName: "51P1P",
        clue: "1. Click <strong>Initialize Grid States</strong> below.<br>2. Switch to the <strong>QuickSet Logic</strong> tab above.<br>3. Locate the <strong>51P1P (Phase Time overcurrent Pickup)</strong> field and change its value to <strong>2.5</strong>.<br>4. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {
            dom.inputIa.value = 2.0;
            updateInjectorsFromForm();
        }
    },
    "3": {
        title: "3. Phase Time Dial Curve (51P1TD)",
        desc: "Objective: Set the Phase Time Dial (51P1TD) to 1.5. A higher time dial extends the clearing delay, allowing downstream breakers or fuses to clear localized branch faults first.",
        key: "51p1td",
        targetVal: 1.5,
        paramName: "51P1TD",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab above.<br>2. Locate the <strong>51P1TD (Phase Time Dial Curve)</strong> field and change its value to <strong>1.5</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "4": {
        title: "4. Ground Inst Overcurrent (50G1P)",
        desc: "Objective: Set the primary residual Ground Overcurrent pickup (50G1P) to 1.8 A to detect faults involving single line contact to earth.",
        key: "50g1p",
        targetVal: 1.8,
        paramName: "50G1P",
        clue: "1. Click <strong>Initialize Grid States</strong> below.<br>2. Switch to the <strong>QuickSet Logic</strong> tab above.<br>3. Locate the <strong>50G1P (Ground Inst Pickup 1)</strong> field and change its value to <strong>1.8</strong>.<br>4. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {
            dom.inputIg.value = 1.0;
            updateInjectorsFromForm();
        }
    },
    "5": {
        title: "5. Ground Time Overcurrent (51G1P)",
        desc: "Objective: Adjust the Ground Time Overcurrent curve pickup (51G1P) to 0.8 A to protect against persistent high-impedance soil leakage paths.",
        key: "51g1p",
        targetVal: 0.8,
        paramName: "51G1P",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab above.<br>2. Locate the <strong>51G1P (Ground Time overcurrent Pickup)</strong> field and change its value to <strong>0.8</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "6": {
        title: "6. Ground Time Dial Curve (51G1TD)",
        desc: "Objective: Configure the Ground curve Time Dial multiplier (51G1TD) to 0.75 for optimized speed coordination on grounding networks.",
        key: "51g1td",
        targetVal: 0.75,
        paramName: "51G1TD",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>51G1TD (Ground Time Dial)</strong> input and enter <strong>0.75</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "7": {
        title: "7. Neutral Inst Overcurrent (50N1P)",
        desc: "Objective: Adjust the transformer neutral connection overcurrent threshold (50N1P) to 3.0 A.",
        key: "50n1p",
        targetVal: 3.0,
        paramName: "50N1P",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>50N1P (Neutral Inst Pickup 1)</strong> input and enter <strong>3.0</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "8": {
        title: "8. Neg Seq Inst Overcurrent (50Q1P)",
        desc: "Objective: Adjust the Negative Sequence Overcurrent pickup limit (50Q1P) to 1.2 A to protect load machinery rotors from extreme unbalanced heating.",
        key: "50q1p",
        targetVal: 1.2,
        paramName: "50Q1P",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>50Q1P (Neg Seq Inst Pickup 1)</strong> input and enter <strong>1.2</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "9": {
        title: "9. Undervoltage Alarm Level 1 (27P1P)",
        desc: "Objective: Set the Level 1 Phase Undervoltage threshold (27P1P) to 85.0 V to capture grid brownouts and activate warnings.",
        key: "27p1p",
        targetVal: 85.0,
        paramName: "27P1P",
        clue: "1. Click <strong>Initialize Grid States</strong>.<br>2. Switch to the <strong>QuickSet Logic</strong> tab.<br>3. Find the <strong>27P1P (Undervoltage Level 1)</strong> input and enter <strong>85.0</strong>.<br>4. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {
            dom.inputVa.value = 120;
            updateInjectorsFromForm();
        }
    },
    "10": {
        title: "10. Undervoltage Emergency Level 2 (27P2P)",
        desc: "Objective: Adjust the Level 2 Emergency Undervoltage limit (27P2P) to 75.0 V to isolate motors during major line losses.",
        key: "27p2p",
        targetVal: 75.0,
        paramName: "27P2P",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>27P2P (Undervoltage Level 2)</strong> input and enter <strong>75.0</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "11": {
        title: "11. Overvoltage Protection Level 1 (59P1P)",
        desc: "Objective: Configure the Level 1 Overvoltage protection parameter (59P1P) to 138.0 V.",
        key: "59p1p",
        targetVal: 138.0,
        paramName: "59P1P",
        clue: "1. Click <strong>Initialize Grid States</strong>.<br>2. Switch to the <strong>QuickSet Logic</strong> tab.<br>3. Find the <strong>59P1P (Overvoltage Level 1)</strong> input and enter <strong>138.0</strong>.<br>4. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {
            dom.inputVa.value = 120;
            updateInjectorsFromForm();
        }
    },
    "12": {
        title: "12. Overvoltage Surge Isolation Level 2 (59P2P)",
        desc: "Objective: Calibrate the emergency level 2 Overvoltage surge cutoff parameter (59P2P) to 142.0 V.",
        key: "59p2p",
        targetVal: 142.0,
        paramName: "59P2P",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>59P2P (Overvoltage Level 2)</strong> input and enter <strong>142.0</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "13": {
        title: "13. Neg Seq Overvoltage Protection (59Q1P)",
        desc: "Objective: Establish the Negative Sequence Overvoltage limit (59Q1P) at 38.0 V to prevent heating damage from voltage unbalance.",
        key: "59q1p",
        targetVal: 38.0,
        paramName: "59Q1P",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>59Q1P (Neg Seq Overvoltage)</strong> input and enter <strong>38.0</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "14": {
        title: "14. Load Shedding Underfrequency (81U1P)",
        desc: "Objective: Adjust the Level 1 Underfrequency pickup setting (81U1P) to 58.8 Hz.",
        key: "81u1p",
        targetVal: 58.8,
        paramName: "81U1P",
        clue: "1. Click <strong>Initialize Grid States</strong>.<br>2. Switch to the <strong>QuickSet Logic</strong> tab.<br>3. Find the <strong>81U1P (Underfrequency Level 1)</strong> input and enter <strong>58.8</strong>.<br>4. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {
            dom.inputFreq.value = 60.0;
            updateInjectorsFromForm();
        }
    },
    "15": {
        title: "15. Turbine Overfrequency Protection (81O1P)",
        desc: "Objective: Configure the Overfrequency alarm trigger (81O1P) to 61.2 Hz.",
        key: "81o1p",
        targetVal: 61.2,
        paramName: "81O1P",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>81O1P (Overfrequency Level 1)</strong> input and enter <strong>61.2</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "16": {
        title: "16. Grid Island Rate-of-Change (81R1P)",
        desc: "Objective: Set the frequency rate-of-change RoCoF element (81R1P) to 1.5 Hz/sec to isolate islands during power slips.",
        key: "81r1p",
        targetVal: 1.5,
        paramName: "81R1P",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>81R1P (RoCoF frequency slip rate)</strong> input and enter <strong>1.5</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "17": {
        title: "17. Safe Synchronism Check Angle (25ANG)",
        desc: "Objective: Restrict the maximum permissive Sync-Check phase angle window (25ANG) to 15.0°.",
        key: "25ang",
        targetVal: 15.0,
        paramName: "25ANG",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>25ANG (Sync Permissive Angle)</strong> input and enter <strong>15.0</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "18": {
        title: "18. Sync Bus Voltage Difference (25VDIFF)",
        desc: "Objective: Set the maximum voltage difference Sync limit (25VDIFF) to 8.0 V.",
        key: "25vdiff",
        targetVal: 8.0,
        paramName: "25VDIFF",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>25VDIFF (Sync Permissive Voltage Difference)</strong> input and enter <strong>8.0</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "19": {
        title: "19. Turbine Reverse Power Lockout (32P1P)",
        desc: "Objective: Calibrate the Reverse Power pickup element (32P1P) to -0.2 kW to isolate motoring generators.",
        key: "32p1p",
        targetVal: -0.2,
        paramName: "32P1P",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>32P1P (Reverse Power Pickup)</strong> input and enter <strong>-0.2</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "20": {
        title: "20. Transformer Overtemp Alarm (49T)",
        desc: "Objective: Configure the thermal RTD winding alarm limit (49T) to 90.0 °C.",
        key: "49t",
        targetVal: 90.0,
        paramName: "49T",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>49T (RTD Overcurrent Winding Temp Warning Limit)</strong> input and enter <strong>90.0</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "21": {
        title: "21. Heavy Winding Temperature Trip (49WDGT)",
        desc: "Objective: Set the Euler integration hot-spot trip limit (49WDGT) to 125.0 °C to trigger trip commands on thermal overload.",
        key: "49wdgt",
        targetVal: 125.0,
        paramName: "49WDGT",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>49WDGT (RTD Overcurrent Winding Temp Trip Limit)</strong> input and enter <strong>125.0</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "22": {
        title: "22. Line Differential Selectivity (87LT)",
        desc: "Objective: Configure the Line Differential current tripping threshold (87LT) to 150.0 A.",
        key: "87lt",
        targetVal: 150.0,
        paramName: "87LT",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>87LT (Line Differential Selectivity)</strong> input and enter <strong>150.0</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "23": {
        title: "23. Arc Flash Fault Current (50PAF)",
        desc: "Objective: Establish the Phase Arc Flash overcurrent pickup (50PAF) at 2.5 A to detect light flash coincident current.",
        key: "50paf",
        targetVal: 2.5,
        paramName: "50PAF",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>50PAF (Arc Flash Overcurrent limit)</strong> input and enter <strong>2.5</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "24": {
        title: "24. Recloser Line Restoration Attempts (79SHOTS)",
        desc: "Objective: Set the number of automatic reclosing attempts (79SHOTS) to 3.",
        key: "79shots",
        targetVal: 3,
        paramName: "79SHOTS",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>79SHOTS (Auto Reclosing Attempts)</strong> input and enter <strong>3</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "25": {
        title: "25. Recloser Dead Time Reset Timer (79RST)",
        desc: "Objective: Set the reclosing cycle reset timer limit (79RST) to 45 seconds.",
        key: "79rst",
        targetVal: 45,
        paramName: "79RST",
        clue: "1. Switch to the <strong>QuickSet Logic</strong> tab.<br>2. Find the <strong>79RST (Reclosing cycle reset timing)</strong> input and enter <strong>45</strong>.<br>3. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "26": {
        title: "26. Customizable SELogic Trip Custom Logic",
        desc: "Objective: Update the SELogic Trip equation ('selogic_trip') to include the arc flash elements: '51P1T OR 50PAF'. This combines thermal time curves and light sensing.",
        key: "selogic_trip",
        targetVal: "51P1T OR 50PAF",
        paramName: "SELOGIC_TRIP",
        clue: "1. Go to the <strong>AcSELerator Connect</strong> tab.<br>2. Set target selector to <strong>SELOGIC_TRIP</strong>.<br>3. Use the block builder chips below it to construct: <strong>51P1T OR 50PAF</strong>.<br>4. Click <strong>Save Compiled Logic</strong>.<br>5. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "27": {
        title: "27. Contact Assignation (OUT101)",
        desc: "Objective: Set the primary output relay contact 101 logic equation ('selogic_out101') to pick up on: 'TRIP OR 50G1'.",
        key: "selogic_out101",
        targetVal: "TRIP OR 50G1",
        paramName: "SELOGIC_OUT101",
        clue: "1. Go to the <strong>AcSELerator Connect</strong> tab.<br>2. Set target selector to <strong>SELOGIC_OUT101</strong>.<br>3. Construct logic expression: <strong>TRIP OR 50G1</strong> using the chip buttons.<br>4. Click <strong>Save Compiled Logic</strong>.<br>5. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "28": {
        title: "28. Front Panel Target LED 1 Map (T01_LED)",
        desc: "Objective: Set the front panel LED Target 1 label setting ('t01_led') to evaluate '51P1'.",
        key: "t01_led",
        targetVal: "51P1",
        paramName: "T01_LED",
        clue: "1. Go to the <strong>AcSELerator Connect</strong> tab.<br>2. Set target selector to <strong>T01_LED</strong>.<br>3. Construct the logic expression: <strong>51P1</strong>.<br>4. Click <strong>Save Compiled Logic</strong>.<br>5. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "29": {
        title: "29. Front Panel Target LED 2 Map (T02_LED)",
        desc: "Objective: Map the LED Target 2 hardware indicator setting ('t02_led') to evaluate '50G1'.",
        key: "t02_led",
        targetVal: "50G1",
        paramName: "T02_LED",
        clue: "1. Go to the <strong>AcSELerator Connect</strong> tab.<br>2. Set target selector to <strong>T02_LED</strong>.<br>3. Construct the logic expression: <strong>50G1</strong>.<br>4. Click <strong>Save Compiled Logic</strong>.<br>5. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    },
    "30": {
        title: "30. Front Panel Target LED 4 Map (T04_LED)",
        desc: "Objective: Set the front panel LED Target 4 ('t04_led') logic variable map to respond to 'TRIP' events.",
        key: "t04_led",
        targetVal: "TRIP",
        paramName: "T04_LED",
        clue: "1. Go to the <strong>AcSELerator Connect</strong> tab.<br>2. Set target selector to <strong>T04_LED</strong> (Target LED 4).<br>3. Construct logic expression: <strong>TRIP</strong>.<br>4. Click <strong>Save Compiled Logic</strong>.<br>5. Return here and click <strong>Check Settings & Grade</strong>.",
        init: () => {}
    }
};

let practiceSolvedList = {};
try {
    const localSolved = localStorage.getItem('sel_practice_solved');
    if (localSolved) {
        practiceSolvedList = JSON.parse(localSolved);
    }
} catch(e) {}

function updatePracticePanel() {
    if (!dom.practiceSelect) return;
    const activeId = dom.practiceSelect.value;
    const scenario = practiceScenarios[activeId];
    if (!scenario) return;
    
    dom.practiceTitle.innerText = scenario.title;
    dom.practiceDesc.innerText = scenario.desc;
    dom.practiceKey.innerText = scenario.paramName;
    
    const clueEl = document.getElementById('practice-clue');
    if (clueEl) {
        clueEl.innerHTML = scenario.clue || "Adjust setting values via QuickSet Logic tab inputs or the front panel HMI screen.";
    }
    
    // Clear all existing blink guides
    document.querySelectorAll('.cr-tab-btn').forEach(btn => btn.classList.remove('blink-tab'));
    if (dom.btnPracticeApply) dom.btnPracticeApply.classList.remove('blink-button');
    if (dom.btnHudApply) dom.btnHudApply.classList.remove('blink-button');
    document.querySelectorAll('input, select').forEach(el => el.classList.remove('blink-input'));
    
    // If scenario is not completed, blink the Initialize button to guide user
    if (!practiceSolvedList[activeId]) {
        if (!state.practiceGridInitialized) {
            if (dom.btnPracticeApply) dom.btnPracticeApply.classList.add('blink-button');
            if (dom.btnHudApply) dom.btnHudApply.classList.add('blink-button');
        } else {
            // Blink the QuickSet Logic tab header to guide the user to the settings tab
            const qSetTab = document.getElementById('btn-tab-quickset');
            if (qSetTab && !document.getElementById('tab-content-quickset').classList.contains('active')) {
                qSetTab.classList.add('blink-tab');
            }
            // Also blink the actual target input field inside the settings menu
            const targetInputId = `set-${scenario.key.toLowerCase()}`;
            const targetInput = document.getElementById(targetInputId);
            if (targetInput) {
                targetInput.classList.add('blink-input');
            }
            const tsTargetInput = document.getElementById(`ts-set-${scenario.key.toLowerCase()}`);
            if (tsTargetInput) {
                tsTargetInput.classList.add('blink-input');
            }
        }
    }
    
    const liveVal = state.settings[scenario.key];
    const liveValStr = liveVal !== undefined ? liveVal : "Not Set";
    dom.practiceCurrent.innerText = liveValStr;
    dom.practiceTarget.innerText = scenario.targetVal;
    
    // Sync to persistent HUD widget
    if (dom.hudTitle) dom.hudTitle.innerText = scenario.title;
    if (dom.hudDesc) dom.hudDesc.innerText = scenario.desc;
    if (dom.hudClue) dom.hudClue.innerHTML = scenario.clue || "Adjust setting values via QuickSet Logic tab inputs or the front panel HMI screen.";
    if (dom.hudKey) dom.hudKey.innerText = scenario.paramName;
    if (dom.hudCurrent) dom.hudCurrent.innerText = liveValStr;
    if (dom.hudTarget) dom.hudTarget.innerText = scenario.targetVal;
    
    // Update status dot on HUD
    if (dom.hudStatusDot) {
        dom.hudStatusDot.classList.remove('active', 'solved');
        if (practiceSolvedList[activeId]) {
            dom.hudStatusDot.classList.add('solved');
        } else {
            dom.hudStatusDot.classList.add('active');
        }
    }
    
    const solvedCount = Object.keys(practiceSolvedList).length;
    dom.practiceScoreboard.innerText = `Score: ${solvedCount} / 30 Passed`;
    
    const resBox = dom.practiceResult;
    if (practiceSolvedList[activeId]) {
        resBox.style.display = "block";
        resBox.style.backgroundColor = "rgba(16, 185, 129, 0.15)";
        resBox.style.color = "#16a34a";
        resBox.style.border = "1.5px solid #16a34a";
        resBox.innerHTML = "✓ SCENARIO COMPLETED - Verification successful.";
    } else {
        resBox.style.display = "none";
    }
}

const getScenarioEducationalText = (key, val) => {
    const textMap = {
        "50p1p": `You configured the Phase Instantaneous Overcurrent Level 1 Pickup to ${val} A. This ensures instantaneous clearance of high-current phase faults near the substation before time-overcurrent curves accumulate.`,
        "51p1p": `You set the Phase Time Overcurrent Pickup threshold to ${val} A. This protects the line from sustained thermal overloads while allowing short-duration transient loads to pass.`,
        "51p1td": `You set the Phase Time Dial to ${val}. The time dial scales the curve vertically, providing coordination delay so downstream fuses or branch breakers can clear localized faults first.`,
        "50g1p": `You set the Ground Instantaneous Pickup to ${val} A. This rapidly isolates single-line-to-ground faults which constitute the majority of distribution system anomalies.`,
        "51g1p": `You configured the Ground Time Overcurrent Pickup to ${val} A to detect low-current resistive faults to ground with coordinated inverse time characteristics.`,
        "51g1td": `You set the Ground Time Dial to ${val}, defining the ground fault coordination margin relative to downstream safety protective switches.`,
        "50n1p": `You set the Neutral Instantaneous Overcurrent Pickup to ${val} A to detect imbalances in the return path of the neutral conductor.`,
        "50q1p": `You adjusted the Negative Sequence Overcurrent Pickup to ${val} A. This detects phase imbalances and prevents rotor overheating in nearby generators and motors.`,
        "27p1p": `You set the Undervoltage Level 1 Alarm to ${val} V. This alerts SCADA operators to utility dropouts or brownouts.`,
        "27p2p": `You programmed the Undervoltage Level 2 Emergency trip to ${val} V to isolate critical motors from stalling during extreme voltage collapses.`,
        "59p1p": `You set the Overvoltage Level 1 Alarm to ${val} V, warning of transformer tap-changer malfunction or reactive power surges.`,
        "59p2p": `You set the Overvoltage Level 2 Emergency isolation limit to ${val} V to prevent insulation breakdown in electrical machinery.`,
        "59q1p": `You adjusted the Negative Sequence Overvoltage limit to ${val} V to detect severe voltage unbalance caused by open phases.`,
        "81u1p": `You configured the Load Shedding Underfrequency trigger to ${val} Hz. This automatically sheds non-essential load to stabilize grid frequency during generator tripping events.`,
        "81o1p": `You set the Turbine Overfrequency Protection limit to ${val} Hz to prevent turbine overspeed damage when generators suddenly lose load.`,
        "81r1p": `You programmed the Rate-of-Change-of-Frequency (df/dt) limit to ${val} Hz/s to instantly detect grid islanding events.`,
        "25ang": `You configured the Synchronism Check Phase Angle to ${val} degrees, preventing massive transients when closing breakers between out-of-sync lines.`,
        "25vdiff": `You set the Sync Bus Voltage Difference limit to ${val} V, ensuring safety when reconnecting separate grid islands.`,
        "32p1p": `You set the Reverse Power Lockout threshold to ${val} kW, preventing motor action in generators when steam or fuel supplies fail.`,
        "49t": `You set the Winding Temperature Alarm threshold to ${val} °C, warning operators to shed load before insulation degrades.`,
        "49wdgt": `You set the Hot-Spot Winding Temperature Trip to ${val} °C to prevent catastrophic transformer fire.`,
        "87lt": `You set the Line Differential Sensitivity to ${val} A to instantly detect phase imbalances along the protected feeder.`,
        "50paf": `You set the Arc Flash Optical Pickup current to ${val} A to ensure high-speed clearing only when actual high-current arcs are detected.`,
        "79shots": `You set the Auto-Recloser Reclose attempts to ${val}. This controls the number of open-close cycles allowed before locking out the breaker.`,
        "79rst": `You set the Recloser Reset time-delay to ${val} seconds. Once the grid remains stable for this period, the reclose shot counter resets to zero.`,
        "selogic_trip": `You programmed the custom SELogic breaker trip formula. This implements customized boolean equations to clear breaker switches under specific logic combinations.`,
        "selogic_out101": `You assigned the physical contact relay OUT101 to close under your custom logic rules.`,
        "t01_led": `You mapped Target LED 1 to show status for ${val}, customizing the physical display panel target flags.`,
        "t02_led": `You mapped Target LED 2 to show status for ${val}.`,
        "t04_led": `You mapped Target LED 4 to show status for ${val}.`
    };
    return textMap[key.toLowerCase()] || `You successfully programmed the setting parameter '${key.toUpperCase()}' to '${val}'. This aligns the protective relays coordinate parameters and stabilizes system protection.`;
};

function initPracticeListeners() {
    if (!dom.practiceSelect) return;
    
    dom.practiceSelect.addEventListener('change', () => {
        state.practiceGridInitialized = false;
        updatePracticePanel();
    });
    
    const handleInitializeGrid = () => {
        state.practiceGridInitialized = true;
        
        const activeId = dom.practiceSelect.value;
        const scenario = practiceScenarios[activeId];
        if (scenario && scenario.init) {
            scenario.init();
            showToast("Grid state initialized for practice scenario.", "INFO");
            if (typeof playKeyClick === 'function') playKeyClick();
        }
        updatePracticePanel();
    };

    if (dom.btnPracticeApply) dom.btnPracticeApply.addEventListener('click', handleInitializeGrid);
    if (dom.btnHudApply) dom.btnHudApply.addEventListener('click', handleInitializeGrid);
    
    const handleVerifySettings = () => {
        saveToLocalStorage();
        const activeId = dom.practiceSelect.value;
        const scenario = practiceScenarios[activeId];
        if (!scenario) return;
        
        let liveVal = state.settings[scenario.key];
        let isCorrect = false;
        
        if (typeof scenario.targetVal === "string") {
            isCorrect = (liveVal && liveVal.toString().replace(/\s+/g, '') === scenario.targetVal.replace(/\s+/g, ''));
        } else {
            isCorrect = (parseFloat(liveVal) === parseFloat(scenario.targetVal));
        }
        
        const resBox = dom.practiceResult;
        resBox.style.display = "block";
        
        if (isCorrect) {
            practiceSolvedList[activeId] = true;
            localStorage.setItem('sel_practice_solved', JSON.stringify(practiceSolvedList));
            
            resBox.style.backgroundColor = "rgba(16, 185, 129, 0.15)";
            resBox.style.color = "#16a34a";
            resBox.style.border = "1.5px solid #16a34a";
            resBox.innerHTML = "✓ SCENARIO COMPLETED - Verification successful.";
            
            const solvedCount = Object.keys(practiceSolvedList).length;
            
            // Populate Challenge Result Modal with SUCCESS details
            if (dom.resultModal) {
                if (dom.challengeResultIcon) dom.challengeResultIcon.innerText = "🎉";
                if (dom.challengeResultStatusText) {
                    dom.challengeResultStatusText.innerText = "Challenge Cleared!";
                    dom.challengeResultStatusText.style.color = "#16a34a";
                }
                if (dom.challengeResultDesc) {
                    dom.challengeResultDesc.innerHTML = `<strong>Great Job!</strong> You have solved ${scenario.title}.<br><br>${getScenarioEducationalText(scenario.key, scenario.targetVal)}`;
                }
                if (dom.challengeResultScore) dom.challengeResultScore.innerText = `${solvedCount} / 30 Passed`;
                dom.resultModal.classList.remove('hidden');
            }
            
            // Trigger Certificate of Accomplishment Modal on 30/30
            if (solvedCount === 30 && dom.certificateModal) {
                setTimeout(() => {
                    dom.certificateModal.classList.remove('hidden');
                    if (typeof playKeyClick === 'function') playKeyClick();
                }, 1200);
            }
            
            showToast("Scenario Verification Passed!", "INFO");
            if (typeof playBreakerClick === 'function') playBreakerClick(true);
            
            // Clear any blink guides on inputs/tabs
            document.querySelectorAll('.cr-tab-btn').forEach(btn => btn.classList.remove('blink-tab'));
            document.querySelectorAll('input, select').forEach(el => el.classList.remove('blink-input'));
            
            updatePracticePanel();
        } else {
            resBox.style.backgroundColor = "rgba(239, 68, 68, 0.15)";
            resBox.style.color = "#dc2626";
            resBox.style.border = "1.5px solid #dc2626";
            resBox.innerHTML = `✗ FAIL - Current value of ${scenario.paramName} is ${liveVal || "unset"}. It must be set exactly to: ${scenario.targetVal}`;
            
            // Populate Challenge Result Modal with FAILURE details
            if (dom.resultModal) {
                if (dom.challengeResultIcon) dom.challengeResultIcon.innerText = "❌";
                if (dom.challengeResultStatusText) {
                    dom.challengeResultStatusText.innerText = "Verification Failed";
                    dom.challengeResultStatusText.style.color = "#ef4444";
                }
                if (dom.challengeResultDesc) {
                    dom.challengeResultDesc.innerHTML = `The relay verification failed.<br><br>The setting <strong>${scenario.paramName}</strong> is currently set to <strong>${liveVal || 'Not Set'}</strong>, but the exercise requires it to be set exactly to <strong>${scenario.targetVal}</strong>.<br><br>Return to the settings page (blinking red) and try again.`;
                }
                const solvedCount = Object.keys(practiceSolvedList).length;
                if (dom.challengeResultScore) dom.challengeResultScore.innerText = `${solvedCount} / 30 Passed`;
                dom.resultModal.classList.remove('hidden');
            }
            
            if (typeof playBreakerClick === 'function') playBreakerClick(false);
        }
    };

    if (dom.btnPracticeCheck) dom.btnPracticeCheck.addEventListener('click', handleVerifySettings);
    if (dom.btnHudCheck) dom.btnHudCheck.addEventListener('click', handleVerifySettings);

    // Wire Result Modal Ok/Close click events
    if (dom.btnChallengeResultOk) {
        dom.btnChallengeResultOk.addEventListener('click', () => {
            if (dom.resultModal) dom.resultModal.classList.add('hidden');
            if (typeof playKeyClick === 'function') playKeyClick();
        });
    }
    if (dom.btnCloseResult) {
        dom.btnCloseResult.addEventListener('click', () => {
            if (dom.resultModal) dom.resultModal.classList.add('hidden');
            if (typeof playKeyClick === 'function') playKeyClick();
        });
    }
    if (dom.resultModal) {
        dom.resultModal.addEventListener('click', (e) => {
            if (e.target === dom.resultModal) {
                dom.resultModal.classList.add('hidden');
            }
        });
    }

    const performGlobalReset = () => {
        if (dom.resetConfirmModal) {
            dom.resetConfirmModal.classList.remove('hidden');
            if (typeof playKeyClick === 'function') playKeyClick();
        }
    };

    // Wire Custom Reset Confirm Modal Buttons
    if (dom.btnResetConfirmYes) {
        dom.btnResetConfirmYes.addEventListener('click', () => {
            localStorage.removeItem('sel_practice_solved');
            localStorage.removeItem('sel_settings_static');
            localStorage.removeItem('sel_events_static');
            localStorage.removeItem('sel_brkr_ops');
            localStorage.removeItem('sel_brkr_wear');
            localStorage.removeItem('sel_language');
            
            if (dom.resetConfirmModal) dom.resetConfirmModal.classList.add('hidden');
            showToast("Restoring factory defaults and rebooting...", "INFO");
            setTimeout(() => {
                location.reload();
            }, 800);
        });
    }

    const cancelResetConfirm = () => {
        if (dom.resetConfirmModal) dom.resetConfirmModal.classList.add('hidden');
        if (typeof playKeyClick === 'function') playKeyClick();
    };

    if (dom.btnResetConfirmCancel) dom.btnResetConfirmCancel.addEventListener('click', cancelResetConfirm);
    if (dom.btnCloseResetConfirm) dom.btnCloseResetConfirm.addEventListener('click', cancelResetConfirm);
    if (dom.resetConfirmModal) {
        dom.resetConfirmModal.addEventListener('click', (e) => {
            if (e.target === dom.resetConfirmModal) cancelResetConfirm();
        });
    }

    if (dom.btnPracticeResetGlobal) {
        dom.btnPracticeResetGlobal.addEventListener('click', performGlobalReset);
    }
    
    if (dom.btnGlobalResetHeader) {
        dom.btnGlobalResetHeader.addEventListener('click', performGlobalReset);
    }

    // Help modal handlers
    if (dom.btnHelpHeader && dom.helpModal) {
        dom.btnHelpHeader.addEventListener('click', () => {
            dom.helpModal.classList.remove('hidden');
            if (typeof playKeyClick === 'function') playKeyClick();
        });
    }

    if (dom.btnCloseHelp && dom.helpModal) {
        dom.btnCloseHelp.addEventListener('click', () => {
            dom.helpModal.classList.add('hidden');
            if (typeof playKeyClick === 'function') playKeyClick();
        });
    }

    if (dom.helpModal) {
        dom.helpModal.addEventListener('click', (e) => {
            if (e.target === dom.helpModal) {
                dom.helpModal.classList.add('hidden');
            }
        });
    }

    // Interactive Guide Mode
    const GUIDE_TOPICS = {
        "btn-op-aux1": {
            title: "AUX 1 Pushbutton",
            desc: "Auxiliary Programmable Pushbutton 1. In typical substation applications, this is mapped via SELogic formulas to toggle specific settings, switch setting groups, initiate testing, or actuate dry contacts to trip peripheral equipment."
        },
        "btn-op-aux": {
            title: "AUX Breaker Control Pushbutton",
            desc: "Typically configured as a global auxiliary breaker switch. For example, it can toggle the automatic reclosing relay (79) on or off, or change breaker interlock settings depending on custom utility logic."
        },
        "btn-op-aux2": {
            title: "AUX 2 Pushbutton",
            desc: "Auxiliary Programmable Pushbutton 2. Can be configured to enable/disable cold load pickup logic, trigger custom diagnostic waveforms, or act as an external trigger command."
        },
        "btn-op-lock": {
            title: "LOCK Operator Control Lockout",
            desc: "Controls the locking mechanism of manual breaker operations. When enabled, it locks out critical manual inputs (CLOSE and TRIP pushbuttons) to prevent unauthorized or accidental field switching."
        },
        "btn-op-aux3": {
            title: "AUX 3 Pushbutton",
            desc: "Auxiliary Programmable Pushbutton 3. Custom-bound to local site functions such as switching settings from Group 1 to Group 2, or isolating local communications channels."
        },
        "btn-op-close": {
            title: "CLOSE Circuit Breaker Pushbutton",
            desc: "Direct manual command to CLOSE the feeder circuit breaker. This initiates the breaker mechanism to restore power to the downstream line, subject to sync-check (25) or custom safety interlock checks."
        },
        "btn-op-aux4": {
            title: "AUX 4 Pushbutton",
            desc: "Auxiliary Programmable Pushbutton 4. Frequently configured for remote SCADA handshake overrides, local display page toggles, or secondary status reset triggers."
        },
        "btn-op-trip": {
            title: "TRIP Circuit Breaker Pushbutton",
            desc: "Direct manual command to TRIP (open) the circuit breaker. This instantly isolates the feeder to de-energize the line. This command bypasses normal protective time-delays for immediate manual safety shutdown."
        },
        "btn-target-reset": {
            title: "TARGET RESET Button",
            desc: "Resets all latched front panel LED targets (such as TRIP, INST OC, PHASE OC) and latching output contacts. After a fault occurs and is cleared, operators press this to acknowledge and clear the fault flag indicators."
        },
        "port-f": {
            title: "PORT F Front Serial Port",
            desc: "A standard EIA-232 serial interface (DB9 port). Used by electrical engineers to connect locally to a PC with a serial crossover cable to download event logs, configure protection parameters, and upload settings via SEL-5030 QuickSet software."
        },
        "btn-key-esc": {
            title: "ESC (Escape) Key",
            desc: "Character LCD interface key. Used to exit current display menus, cancel edits, or navigate back up one level in the local menu structure."
        },
        "btn-key-up": {
            title: "▲ (Up Arrow) Key",
            desc: "Character LCD interface key. Scrolls up through metering lists, parameter values, or options in the character LCD screen display."
        },
        "btn-key-down": {
            title: "▼ (Down Arrow) Key",
            desc: "Character LCD interface key. Scrolls down through metering lists, parameter values, or settings in the character LCD screen display."
        },
        "btn-key-left": {
            title: "◀ (Left Arrow) Key",
            desc: "Character LCD interface key. Navigates left, scrolls sideways in logs, or selects adjacent settings columns."
        },
        "btn-key-right": {
            title: "▶ (Right Arrow) Key",
            desc: "Character LCD interface key. Navigates right, enters sub-menus, or scrolls settings horizontally."
        },
        "btn-key-ent": {
            title: "ENT (Enter) Key",
            desc: "Character LCD interface key. Selects highlighted items, opens settings for editing, and confirms parameter updates on the LCD screen."
        },
        "btn-ts-home": {
            title: "HMI Home Key",
            desc: "Touchscreen sidebar button. Instantly returns the HMI display to the home folder menu, presenting the main application icons."
        },
        "btn-ts-back": {
            title: "HMI Back Key",
            desc: "Touchscreen sidebar button. Navigates back one screen or returns to the parent folder menu."
        },
        "btn-ts-up": {
            title: "HMI Up Scroll Key",
            desc: "Touchscreen sidebar button. Scrolls up in lists, lists of diagnostic alarms, or settings groups."
        },
        "btn-ts-down": {
            title: "HMI Down Scroll Key",
            desc: "Touchscreen sidebar button. Scrolls down in lists, metering diagnostics, or settings groups."
        },
        "btn-ts-trigger": {
            title: "HMI Info/Trigger Key",
            desc: "Touchscreen sidebar button. Displays detailed hardware and firmware metrics, or triggers an on-demand event capture record."
        },
        "btn-ts-reset": {
            title: "HMI Reset Key",
            desc: "Touchscreen sidebar button. Resets rolling peak values, demand metering records, and touchscreen accumulators."
        }
    };

    let currentGuideTargetElement = null;

    if (dom.btnGuideToggle) {
        dom.btnGuideToggle.addEventListener('click', () => {
            state.guideModeActive = !state.guideModeActive;
            if (state.guideModeActive) {
                document.body.classList.add('guide-mode-active');
                dom.btnGuideToggle.classList.add('active');
                dom.btnGuideToggle.innerText = "📘 Interactive Guide: ON";
            } else {
                document.body.classList.remove('guide-mode-active');
                dom.btnGuideToggle.classList.remove('active');
                dom.btnGuideToggle.innerText = "📘 Interactive Guide: OFF";
                if (dom.infoGuideModal) dom.infoGuideModal.classList.add('hidden');
            }
            if (typeof playKeyClick === 'function') playKeyClick();
        });
    }

    // Capture click events on interactive physical elements
    document.addEventListener('click', (e) => {
        if (!state.guideModeActive) return;

        let target = e.target.closest(
            '#btn-op-aux1, #btn-op-aux, #btn-op-aux2, #btn-op-lock, #btn-op-aux3, #btn-op-close, #btn-op-aux4, #btn-op-trip, #btn-target-reset, .db9-port-container, #btn-key-esc, #btn-key-up, #btn-key-down, #btn-key-left, #btn-key-right, #btn-key-ent, #btn-ts-home, #btn-ts-back, #btn-ts-up, #btn-ts-down, #btn-ts-trigger, #btn-ts-reset'
        );

        if (target) {
            e.preventDefault();
            e.stopPropagation();

            let id = target.id;
            if (target.classList.contains('db9-port-container')) {
                id = 'port-f';
            }

            const topic = GUIDE_TOPICS[id];
            if (topic && dom.infoGuideModal) {
                dom.infoGuideTitle.innerText = `📘 Guide: ${topic.title}`;
                dom.infoGuideBody.innerHTML = `
                    <h3 style="font-size: 14px; font-weight: bold; color: #0284c7; margin-bottom: 8px;">${topic.title}</h3>
                    <p style="font-size: 13px; line-height: 1.5; color: #334155; margin-bottom: 12px;">${topic.desc}</p>
                    <div style="font-size: 11px; background-color: #f0f9ff; border-left: 3px solid #0284c7; padding: 8px 12px; border-radius: 0 4px 4px 0; color: #0369a1; margin-top: 10px;">
                        <strong>Simulation Action:</strong> Clicking 'Simulate Action' below will trigger this key/command inside the simulation.
                    </div>
                `;

                currentGuideTargetElement = target;

                if (id === 'port-f') {
                    dom.btnInfoGuideAction.style.display = 'none';
                } else {
                    dom.btnInfoGuideAction.style.display = 'block';
                }

                dom.infoGuideModal.classList.remove('hidden');
                if (typeof playKeyClick === 'function') playKeyClick();
            }
        }
    }, true);

    if (dom.btnInfoGuideAction) {
        dom.btnInfoGuideAction.addEventListener('click', () => {
            if (currentGuideTargetElement && dom.infoGuideModal) {
                dom.infoGuideModal.classList.add('hidden');
                
                // Temporarily disable guideModeActive to allow standard click triggers
                const wasActive = state.guideModeActive;
                state.guideModeActive = false;
                
                // Trigger action
                currentGuideTargetElement.click();
                
                // Restore state
                state.guideModeActive = wasActive;
            }
        });
    }

    const closeInfoGuideModal = () => {
        if (dom.infoGuideModal) {
            dom.infoGuideModal.classList.add('hidden');
            if (typeof playKeyClick === 'function') playKeyClick();
        }
    };

    if (dom.btnInfoGuideClose) dom.btnInfoGuideClose.addEventListener('click', closeInfoGuideModal);
    if (dom.btnCloseInfoGuide) dom.btnCloseInfoGuide.addEventListener('click', closeInfoGuideModal);
    if (dom.infoGuideModal) {
        dom.infoGuideModal.addEventListener('click', (e) => {
            if (e.target === dom.infoGuideModal) closeInfoGuideModal();
        });
    }

    // Practice HUD Card minimize/maximize toggle
    const togglePracticeHud = () => {
        if (!dom.practiceHud) return;
        const isMinimized = dom.practiceHud.classList.toggle('minimized');
        if (dom.btnToggleHud) {
            dom.btnToggleHud.innerText = isMinimized ? "+" : "—";
        }
        if (typeof playKeyClick === 'function') playKeyClick();
    };

    if (dom.btnToggleHud) dom.btnToggleHud.addEventListener('click', togglePracticeHud);
    if (dom.hudHeader) {
        dom.hudHeader.addEventListener('click', (e) => {
            if (e.target !== dom.btnToggleHud) togglePracticeHud();
        });
    }

    // Forward HUD button actions to existing core handlers
    if (dom.btnHudApply) {
        dom.btnHudApply.addEventListener('click', () => {
            if (dom.btnPracticeApply) dom.btnPracticeApply.click();
        });
    }

    if (dom.btnHudCheck) {
        dom.btnHudCheck.addEventListener('click', () => {
            if (dom.btnPracticeCheck) dom.btnPracticeCheck.click();
        });
    }

    // Certificate modal close handlers
    if (dom.btnCertOk) {
        dom.btnCertOk.addEventListener('click', () => {
            if (dom.certificateModal) dom.certificateModal.classList.add('hidden');
            if (typeof playKeyClick === 'function') playKeyClick();
        });
    }
    if (dom.btnCloseCert) {
        dom.btnCloseCert.addEventListener('click', () => {
            if (dom.certificateModal) dom.certificateModal.classList.add('hidden');
            if (typeof playKeyClick === 'function') playKeyClick();
        });
    }
    if (dom.certificateModal) {
        dom.certificateModal.addEventListener('click', (e) => {
            if (e.target === dom.certificateModal) {
                dom.certificateModal.classList.add('hidden');
            }
        });
    }

    // Custom Preset Customizer listeners
    const loadCustomPreset = () => {
        try {
            const saved = localStorage.getItem('sel_custom_preset');
            if (saved) {
                const data = JSON.parse(saved);
                if (dom.presetCustom) {
                    dom.presetCustom.style.display = 'block';
                    dom.presetCustom.onclick = () => {
                        applyPreset(data.ia, data.ib, data.ic, data.ig, data.va, data.vb, data.vc, data.freq);
                        showToast("Custom Preset Applied!", "INFO");
                    };
                }
            }
        } catch(e) {}
    };

    if (dom.btnSaveCustomPreset) {
        dom.btnSaveCustomPreset.addEventListener('click', () => {
            const presetData = {
                ia: state.currents.ia,
                ib: state.currents.ib,
                ic: state.currents.ic,
                ig: state.currents.ig,
                va: state.voltages.va,
                vb: state.voltages.vb,
                vc: state.voltages.vc,
                freq: state.frequency
            };
            localStorage.setItem('sel_custom_preset', JSON.stringify(presetData));
            showToast("Custom Preset Saved!", "INFO");
            loadCustomPreset();
        });
    }

    loadCustomPreset();

    // Bezel Keyboard Hotkey Shortcuts
    window.addEventListener('keydown', (e) => {
        const active = document.activeElement;
        if (active && (active.tagName === 'INPUT' || active.tagName === 'SELECT' || active.tagName === 'TEXTAREA' || active.isContentEditable)) {
            return;
        }
        
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            const btn = document.getElementById('btn-key-up');
            if (btn) btn.click();
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            const btn = document.getElementById('btn-key-down');
            if (btn) btn.click();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            const btn = document.getElementById('btn-key-left');
            if (btn) btn.click();
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            const btn = document.getElementById('btn-key-right');
            if (btn) btn.click();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const btn = document.getElementById('btn-key-ent');
            if (btn) btn.click();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            const btn = document.getElementById('btn-key-esc');
            if (btn) btn.click();
        } else if (e.key === 'r' || e.key === 'R') {
            const btn = document.getElementById('btn-target-reset');
            if (btn) btn.click();
        }
    });
    
    updatePracticePanel();
}
