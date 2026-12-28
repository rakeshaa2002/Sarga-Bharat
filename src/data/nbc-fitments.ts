/*
 * Which NBC bearing fits which vehicle, from three tables of the NBC Product Range Book (February 2023): car wheel
 * bearings, automotive sizes (new introduction) and clutch release bearing applications.
 *
 * Bearing numbers are as printed. Vehicle names are tidied: the book's misspellings are corrected (Dezire, Nisaan,
 * Taurus, Saluto, KUV1OO …), rows that repeat a bearing for the same maker and position are merged, and Suzuki
 * two-wheelers, which the book lists under Yamaha and TVS, are shown under Suzuki. Makers are named only to identify
 * the vehicle. The page asks visitors to confirm against the old bearing before ordering.
 */

export type VehicleKind = 'two-wheeler' | 'car' | 'utility' | 'commercial' | 'tractor'
export type FitmentPart = 'wheel' | 'drive' | 'clutch'

export interface Fitment {
  kind: VehicleKind
  maker: string
  no: string
  model: string
  /** where the bearing sits */
  use: string
  part: FitmentPart
  /** pieces used per vehicle at that position, where the book gives it */
  qty?: number
}

export const vehicleKinds: { id: VehicleKind; name: string }[] = [
  { id: 'two-wheeler', name: 'Two & three-wheelers' },
  { id: 'car', name: 'Cars' },
  { id: 'utility', name: 'Utility & light commercial' },
  { id: 'commercial', name: 'Trucks & buses' },
  { id: 'tractor', name: 'Tractors' },
]

export const fitmentParts: { id: FitmentPart; name: string }[] = [
  { id: 'wheel', name: 'Wheel' },
  { id: 'drive', name: 'Engine & gearbox' },
  { id: 'clutch', name: 'Clutch release' },
]

type Row = [no: string, model: string, use: string, part: FitmentPart, qty?: number]

const table: Record<VehicleKind, Record<string, Row[]>> = {
  'two-wheeler': {
    'Hero MotoCorp': [
      ['MLN1201', '160 cc motorcycle, ABZA (BS VI)', 'Crankshaft', 'drive', 1],
      ['AST6204C3', '125 cc scooter (BS IV)', 'Crankcase, left', 'drive', 1],
      ['AST6001RS', 'Super Splendor, Glamour, Ignitor 125 cc (BS VI)', 'Crankcase, left', 'drive', 1],
      ['ML6203', 'Super Splendor, Glamour, Ignitor 125 cc (BS VI)', 'Crankcase, right and left', 'drive', 2],
      ['AST6001RS', 'Xtreme, Achiever, Xpulse 200 cc (BS IV and BS VI)', 'Camshaft', 'drive', 1],
    ],
    'Honda Motorcycle & Scooter': [
      ['60/22LLV', 'Activa 110, Dio 110, Activa 125', 'Rear wheel, final gear shaft', 'wheel', 1],
      ['6002LLH B2', 'Activa 110, Dio 110, Activa 125', 'Cover case, with C26 bush', 'drive', 1],
      ['TS2-N1530', 'Activa and Dio 110 cc (BS VI)', 'Crankshaft, left', 'drive', 1],
      ['N1422', 'Activa and Dio 110 cc (BS VI)', 'Drive shaft, left', 'drive', 1],
      ['AST6204C3', 'Activa 125, Grazia 125', 'Drive shaft, left', 'drive', 1],
      ['ML6301', 'Activa 125 (including BS VI), Grazia 125', 'Drive shaft, right', 'drive', 1],
      ['MLN1506.TF', 'Dream series 110 cc (BS VI, K1E and K1C)', 'Crankshaft, left', 'drive', 1],
      ['MLN1424Z.TF', 'Dream series 110 cc (BS VI, K1E and K1C)', 'Crankshaft, right', 'drive', 1],
      ['MLN1424Z C3', 'CD 110 Dream, CD 110 Dream Deluxe, Shine, Shine XP', 'Crankshaft, right', 'drive', 1],
      ['62/22CX19', '300 cc motorcycle (BS VI)', 'Main shaft, left', 'drive', 1],
      ['ASTN1643PX10 TF', 'CBR 300 cc', 'Crankshaft, left and right', 'drive', 2],
      ['ASTN1645 TF', 'CBR 300 cc', 'Balancer shaft, left and right', 'drive', 1],
    ],
    Yamaha: [
      ['6305CS', 'Fazer 250, Saluto, FZ', 'Crankshaft, left', 'drive', 1],
      ['N1366', 'Fazer 250, Saluto, FZ', 'Crankshaft, right', 'drive', 1],
    ],
    'Suzuki Motorcycle': [
      ['6200RS C3 P6', "Let's 110, Access 125", 'Front hub, left', 'wheel', 1],
      ['6906', 'Gixxer 150, Gixxer 250, Intruder 150', 'Camshaft, left', 'drive', 1],
    ],
    'TVS Motor Company': [
      ['6201LUC3.P6', 'Mopeds and scooterettes', 'Front wheel', 'wheel', 2],
      ['6201LU P6', 'Ntorq 125–150 cc', 'Front wheel, inner', 'wheel', 1],
      ['6301LU P6', 'Apache 160–200 cc, Jive, Victor 110, Radeon, StarCity DLX', 'Front wheel, inner and outer; rear wheel, drum and sprocket side', 'wheel', 2],
      ['ML6203C P6', 'Ntorq 125–150 cc', 'Wheel shaft', 'wheel', 2],
      ['6203 P6', 'Jupiter 125, Radeon, StarCity DLX, StarCity Sports, Victor 110, Jive', 'Counter, clutch and drive shafts, transmission', 'drive', 1],
      ['6001 P6', 'Jupiter 125, Radeon, StarCity DLX, StarCity Sports, Victor 110, Jive', 'Clutch assembly', 'drive', 1],
      ['6205Z P6', 'StarCity DLX, StarCity Sports, Scooty Pep+, Zest', 'Crankshaft, left and right', 'drive', 2],
      ['6305CS P6', 'Radeon, Wego, Jupiter 125, Ntorq 125–150 cc', 'Crankshaft, left', 'drive', 1],
      ['6305CSZ.P6', 'Ntorq 125–150 cc', 'Engine', 'drive', 1],
      ['AST6204C3', '110 and 125 cc scooters (BS VI)', 'Crankcase, left', 'drive', 1],
      ['ML6301 P6', 'Ntorq 125–150 cc', 'Intermediate shaft, transmission', 'drive', 1],
      ['ML6302', 'Apache 160–200 cc', 'Main drive shaft, right, transmission', 'drive', 1],
    ],
    'Mahindra Electric': [
      ['W5205T2XLLU.P6', 'Treo 2.0', 'Wheel hub', 'wheel', 2],
      ['MLN1332LH1A', 'Treo 2.0', 'Transmission', 'drive', 2],
    ],
  },
  car: {
    'Maruti Suzuki': [
      ['AU1103-2LLX2', 'Zen, Alto, Wagon R, Estilo, A-Star', 'Front wheel', 'wheel'],
      ['AU1107-2LLX2', '800, Zen, Esteem, Omni van', 'Front wheel', 'wheel'],
      ['AU1109-2LL', 'Zen, Alto, Wagon R, A-Star, SX4', 'Rear wheel', 'wheel'],
      ['AU1118-2LLX2', 'Swift Dzire, Ritz', 'Front wheel', 'wheel'],
      ['AU1124-2LL', 'Swift, Dzire, Ritz with ABS', 'Front wheel hub', 'wheel'],
      ['N1271', 'Swift, Dzire', 'Rear wheel hub', 'wheel'],
      ['AU1105-2LLX2', 'Swift Dzire (old)', 'Rear wheel', 'wheel'],
      ['AU1122-2LL', 'SX4', 'Front wheel', 'wheel'],
      ['MLN1426N C3', 'Alto K10, Baleno petrol, Celerio petrol, Ignis, new Swift, Dzire petrol, new Wagon R', 'Counter shaft, left', 'drive', 1],
      ['MLN1360 C3', 'Alto K10', 'Input shaft, left', 'drive', 1],
      ['MLN1360 C3', 'Baleno petrol, Celerio petrol, Ignis, new Swift, Dzire petrol, new Wagon R', 'Input shaft, right', 'drive', 1],
      ['ML63/18LLU C3', 'Alto K10, Baleno petrol (YE3)', 'Input shaft, right', 'drive', 1],
      ['N1272RSS', 'Baleno petrol (YRA)', 'Input shaft', 'drive', 1],
      ['AST6205CLLUN', 'Carry (Y9T)', 'Input shaft, front', 'drive', 1],
      ['6000RSS C4', 'Wagon R, Alto, Gypsy', 'Input shaft', 'drive', 1],
      ['N1504XA', 'Ignis, new Swift, Dzire petrol', 'Differential, left and right', 'drive', 2],
      ['CR-21SC', '800, type II', 'Clutch release', 'clutch'],
      ['CR-44SC', 'Alto, Wagon R, Swift petrol; also Matiz', 'Clutch release', 'clutch'],
      ['CR-48 SC', 'Van, type II', 'Clutch release', 'clutch'],
      ['CR-4323 SC', 'Eeco, Versa', 'Clutch release', 'clutch'],
    ],
    'Tata Motors': [
      ['AU1101-2LLX2', 'Indica', 'Front wheel', 'wheel'],
      ['AU1105-2LLX2', 'Indigo, Indigo Marina, Indigo Vista, Indica (new)', 'Rear wheel', 'wheel'],
      ['AU1117-2LLX2', 'Indigo', 'Front wheel', 'wheel'],
      ['AU1122-2LL', 'Winger', 'Front wheel', 'wheel'],
      ['CR-34 SC', 'Indica, Ace Super', 'Clutch release', 'clutch'],
    ],
    Hyundai: [
      ['AU1121-2LL', 'Santro, i10, Verna', 'Front wheel', 'wheel'],
      ['CR-44 SAN', 'Santro', 'Clutch release', 'clutch'],
    ],
    'Mahindra & Mahindra': [
      ['AU1120-2LL', 'Logan', 'Front wheel', 'wheel'],
      ['EMB6206T2XZZ C4', 'eKUV', 'Electric motor', 'drive', 1],
      ['EMB6208T2XZZ C4', 'eKUV', 'Electric motor', 'drive', 1],
    ],
    Toyota: [['TU1204', 'Innova', 'Front wheel', 'wheel']],
    Ford: [
      ['AU1117-2LLX2', 'Ikon', 'Front wheel', 'wheel'],
      ['DU295337ZZ', 'Figo, Fiesta', 'Rear wheel', 'wheel'],
      ['AST1361LLUA', 'Figo, Aspire', 'Transmission', 'drive', 1],
      ['ASTBG1361LLUA', 'Figo, Aspire', 'Transmission', 'drive', 1],
    ],
    'Renault & Nissan': [
      ['AU1112-2LLX', 'Nissan Micra', 'Front wheel', 'wheel'],
      ['AU1111-2LX2LX', 'Nissan Micra', 'Rear wheel', 'wheel'],
      ['AU1113-2LXL-ABS', 'New Nissan Micra', 'Front wheel, ABS', 'wheel', 2],
      ['AU1114-2LXL-ABS', 'Nissan Terrano, Renault Duster', 'Front wheel hub, ABS', 'wheel', 2],
      ['TS2-20X56X17N', 'Nissan Micra, Sunny', 'Transmission', 'drive', 2],
      ['TS2N1126', 'Nissan Micra, Sunny', 'Transmission', 'drive', 2],
      ['TS2-20X56X17N', 'Renault Kwid', 'Gearbox', 'drive', 1],
      ['6305NXLLU C4', 'Renault Kwid', 'Gearbox', 'drive', 1],
    ],
    'Skoda & Volkswagen': [['AU1123-2LL', 'Octavia, Rapid, Polo, Vento', 'Rear wheel', 'wheel']],
    Fiat: [['AU1101-2LLX2', 'Uno', 'Front wheel', 'wheel']],
    Citroën: [['MLN1362LLH1A', 'Five-speed models', 'Gearbox', 'drive', 1]],
  },
  utility: {
    'Mahindra & Mahindra': [
      ['TS2N1331XAT2XLLX', 'Bolero, Scorpio, Xylo', 'Front wheel', 'wheel'],
      ['N1501XAT2XLLX', 'Bolero, Scorpio', 'Rear wheel', 'wheel', 2],
      ['AU1116-2LL', 'Maximo', 'Front wheel', 'wheel'],
      ['ML-TS2-N1332X19LLH1A', 'Bolero, Scorpio', 'Gearbox', 'drive', 1],
      ['6304/22MLLUC3', 'KUV100', 'Transmission', 'drive', 1],
      ['RNU2204E', 'KUV100', 'Transmission', 'drive', 1],
      ['6204M C3', 'Jeeto', 'Gearbox', 'drive', 1],
      ['CR-10MB', 'Bolero', 'Clutch release', 'clutch'],
      ['CR-71MC', 'Scorpio', 'Clutch release', 'clutch'],
      ['CR-71PMC', 'Scorpio, new model', 'Clutch release, with plastic hub', 'clutch'],
      ['CR-12 MM', 'MM540D, Jeep, Armada; also Ambassador', 'Clutch release', 'clutch'],
      ['CR-12 MMH', 'Jeep, Casper, Major, Commander, Pick-up; also Ambassador', 'Clutch release, with hub', 'clutch'],
      ['CR-2145MM', 'Maximo', 'Clutch release', 'clutch'],
    ],
    'Tata Motors': [
      ['N1293XAT2XLLX', 'Xenon, 207 DI and pick-up', 'Rear wheel', 'wheel', 2],
      ['N1501XAT2XLLX', 'Xenon, 207 DI', 'Front wheel', 'wheel', 2],
      ['N1408XA', 'Ace 1300 cc', 'Differential', 'drive', 2],
      ['CR-44SC', 'Ace', 'Clutch release', 'clutch'],
      ['CR-34 SC', 'Ace Super', 'Clutch release', 'clutch'],
      ['CR-1888451', '407', 'Clutch release', 'clutch'],
      ['CR-1888451WH', '407', 'Clutch release, with hub', 'clutch'],
    ],
    'Ashok Leyland': [
      ['N1408XA', 'Dost, Dost Plus', 'Rear wheel', 'wheel', 2],
      ['N1501XAT2XLLX', 'Phoenix pick-up', 'Rear wheel', 'wheel', 2],
      ['NJ2205ET2X', 'Dost', 'Gearbox', 'drive', 1],
      ['TM-W5205T2XLLHAN', 'Dost', 'Gearbox', 'drive', 1],
      ['TM63/32LLHAN C3', 'Dost', 'Gearbox', 'drive', 1],
      ['ASTBN1389X19LLH1A C3', 'Dost', 'Gearbox', 'drive', 1],
      ['5205T2X', 'Dost', 'Gearbox', 'drive', 1],
      ['CR-41', 'Dost', 'Clutch release', 'clutch'],
      ['CR-41 WH', 'Dost', 'Clutch release, with hub', 'clutch'],
    ],
    'Force Motors': [
      ['MLB-N1412T2XLLU C3', 'Tempo Traveller, PT, Cruiser', 'Transmission', 'drive', 1],
      ['ASTBN1569XA', 'Tempo Traveller, PT, Cruiser', 'Transmission', 'drive', 1],
    ],
  },
  commercial: {
    'Tata Motors': [
      ['30221F', 'Forza 54-tonner', 'Rear wheel, inner', 'wheel', 2],
      ['N1612XAT2XLLX', '48 and 55-tonne models', 'Rear wheel', 'wheel', 1],
      ['N1615XAT2XLLX', '48 and 55-tonne models', 'Front wheel', 'wheel', 1],
      ['NU312E', 'GB 950 gearbox', 'Transmission', 'drive', 1],
      ['32022XF', 'Forza 54-tonner', 'Differential', 'drive', 2],
      ['AST9185XA/9121F', 'RA114 heavy-duty axle', 'Pinion', 'drive', 2],
      ['NJK2309N', 'RA114 heavy-duty axle', 'Pinion nose', 'drive', 2],
      ['477213LXA', 'RA109 heavy-duty axle', 'Pinion', 'drive', 1],
      ['CR-1888180', '1210, 1312, 1313, 1510, 1512, 1612, 1613, 1615, 1616', 'Clutch release', 'clutch'],
      ['CR-1888180WH', '1210, 1312, 1313, 1510, 1512, 1612, 1613, 1615, 1616', 'Clutch release, with hub', 'clutch'],
      ['CR-5592', '1109, 1112, 1210, 1312, 1510, 1512, 1612, 1613 Turbo', 'Clutch release', 'clutch'],
      ['CR-55TM', '909, 1109, 1112, 1210, 1312, 1510, 1512, 1612, 1613', 'Clutch release, self-centring', 'clutch'],
      ['CR-55TPH', '909, 1109 Turbo', 'Clutch release, with plastic hub', 'clutch'],
      ['CR-60TM', 'GB 60 gearbox, 1.75 in', 'Clutch release', 'clutch'],
      ['CR-3527', 'GB 75 gearbox', 'Clutch release, without hub', 'clutch'],
      ['CR-75WH', 'GB 75 gearbox', 'Clutch release, with hub', 'clutch'],
      ['CR-75WH (LONG HUB)', 'GB 75 gearbox', 'Clutch release, with long hub', 'clutch'],
      ['CR-4546SC', 'GB 75 gearbox', 'Clutch release, short hub, self-centring', 'clutch'],
      ['CR-4576SC', 'GB 75 gearbox', 'Clutch release, with hub, self-centring', 'clutch'],
      ['CR-6667SC', 'GB 75 gearbox', 'Clutch release, self-centring', 'clutch'],
      ['CR-4569SC', 'LPT 3718, LPT 2523 with GB 1150 gearbox, 380 mm clutch', 'Clutch release', 'clutch'],
      ['CR-7896 SC', 'Prima, 430 mm clutch, 2.0 in spline', 'Clutch release, self-centring', 'clutch'],
      ['CR-356437(805345)', 'Tata TC', 'Fan support bearing', 'drive'],
      ['CR-805345WH', 'Tata TC', 'Fan support assembly', 'drive'],
    ],
    'Ashok Leyland': [
      ['3984MANXA/3920F', 'Stag', 'Rear wheel, inner', 'wheel', 2],
      ['42690XA/42620F', 'Stag', 'Rear wheel, outer', 'wheel', 2],
      ['42687/42620F', 'Boss', 'Rear wheel, outer', 'wheel', 2],
      ['TS2-6216 C3', 'Nine-speed gearbox', 'Planetary casing, rear', 'drive', 1],
      ['TS2-16014 C3', 'Nine-speed gearbox', 'Planetary ring gear carrier', 'drive', 1],
      ['4TB47490/47420', 'Nine-speed gearbox', 'Input shaft', 'drive', 1],
      ['4TB33889XA/33822F', 'Nine-speed gearbox', 'Lay shaft, rear', 'drive', 1],
      ['TS2-HM807046XA/10TSF', 'Nine-speed gearbox', 'Main shaft, rear', 'drive', 1],
      ['TMB2789/TMB2729', 'Six-speed gearbox', 'Transmission', 'drive', 1],
      ['N1242C4', '92S multi-axle', 'Pinion nose, differential case', 'drive', 1],
      ['CR-27', 'Taurus (D-1511)', 'Clutch release', 'clutch'],
      ['CR-27 WH', 'Taurus (D-1511)', 'Clutch release, with hub', 'clutch'],
      ['CR-6647-47', '1616 haulage, 1.5 in clutch', 'Clutch release', 'clutch'],
      ['CR-6657', 'U-Truck 25–40 tonne, nine-speed gearbox, 1.7 in', 'Clutch release', 'clutch'],
      ['CR-4556 SC', '25–40 tonne tipper, 1.7 in', 'Clutch release', 'clutch'],
      ['CR-6695 SC', '2516IL, 3116IL, 3118IL, 4019IL, 3518IL, 2516XL, 1218 Boss, 918 Boss', 'Clutch release', 'clutch'],
      ['CR-6698 SC', '25–31 tonne, 1.75 in, 95GB and 850 OD gearbox', 'Clutch release', 'clutch'],
    ],
    'BharatBenz (Daimler)': [
      ['N1302', '12 tonne and above', 'Pinion nose, S145', 'drive', 1],
      ['TMB32212', 'G131 gearbox', 'Transmission', 'drive', 1],
      ['CR-6575 SC', '380 mm clutch', 'Clutch release', 'clutch'],
    ],
    Eicher: [
      ['CR-ME2710', 'Canter', 'Clutch release', 'clutch'],
      ['CR-7896 SC', 'Pro 8000', 'Clutch release, self-centring', 'clutch'],
    ],
  },
  tractor: {
    'Escorts Kubota': [
      ['ML5205T2X', 'MU4501 (45 hp)', 'Transmission', 'drive', 1],
      ['6310 TF C3', 'MU5502', 'Transmission', 'drive', 1],
      ['ML6209', 'MU5502', 'Transmission', 'drive', 1],
      ['CR-D12', 'Escort 345, farm tractors (ECB14)', 'Clutch release', 'clutch'],
    ],
    'John Deere': [
      ['6909LLUA', '5D and 5E series', 'Gearbox', 'drive', 1],
      ['6911ZZ', '5D and 5E series', 'Gearbox', 'drive', 1],
      ['MLB-N1392', '5D and 5E series', 'Gearbox', 'drive', 1],
      ['6307LU', '5D and 5E series', 'Transmission', 'drive', 1],
      ['6405LU', '5D and 5E series', 'Transmission', 'drive', 1],
      ['CR-14ACB', '5103, 5203, 5310', 'Clutch release, angular contact', 'clutch'],
    ],
    'TAFE & Massey Ferguson': [
      ['TM6210LUNR', 'All TAFE models', 'Main shaft, rear, transmission', 'drive', 1],
      ['6212C', 'All TAFE models', 'Rear axle differential, rear wheel', 'drive', 1],
      ['CR-1035', 'Massey Ferguson', 'Clutch release', 'clutch'],
      ['CR-1035 CBH', 'MF 1035 DI, 35 hp and 45 hp', 'Clutch release, with hub', 'clutch'],
      ['CR-14ACB', 'MF 1035', 'Clutch release, angular contact', 'clutch'],
      ['CR-CT1310', 'MF 245', 'Clutch release', 'clutch'],
      ['CR-1888180', 'MF DI 2145, DI 1035, combine harvesters', 'Clutch release', 'clutch'],
    ],
    Eicher: [
      ['N1449XA', 'Chhotu 188', 'Transmission', 'drive', 1],
      ['16150XA/16282', 'Eicher tractors', 'Transmission', 'drive', 1],
      ['6206ZNR', 'Maha Chhotu', 'Gearbox', 'drive', 1],
      ['CR-6544', 'New models', 'Clutch release', 'clutch'],
      ['CR-7544', 'New models (OE no. ID304644)', 'Clutch release', 'clutch'],
      ['CR-306445C', 'Eicher; also ACE, ITL', 'Clutch release', 'clutch'],
    ],
    'Sonalika (ITL)': [
      ['NUP210E C3', 'Sonalika tractors', 'Transmission', 'drive', 1],
      ['CR-3527', 'Sonalika tractors', 'Clutch release', 'clutch'],
      ['CR-1002', 'ITL tractors', 'Clutch release', 'clutch'],
      ['CR-1002 LLU', 'ITL tractors', 'Clutch release', 'clutch'],
    ],
    'Mahindra & Swaraj': [
      ['NUP209EJ2', 'Swaraj tractors', 'Gearbox', 'drive', 1],
      ['CR-1035', 'Swaraj', 'Clutch release', 'clutch'],
      ['CR-14ACB', 'Mahindra Arjun, Swaraj', 'Clutch release, angular contact', 'clutch'],
      ['CR-3527', 'Mahindra Swaraj', 'Clutch release', 'clutch'],
      ['CR-CT1310', 'Swaraj 885', 'Clutch release', 'clutch'],
      ['CR-1002', 'Swaraj (PTL)', 'Clutch release', 'clutch'],
      ['CR-1002 LLU', 'Swaraj (PTL)', 'Clutch release', 'clutch'],
    ],
    'Preet Tractors': [
      ['CR1002LLUA', '40 hp and above', 'Dual clutch release', 'clutch', 1],
      ['CR-1002', 'Preet tractors', 'Clutch release', 'clutch'],
      ['CR-1002 LLU', 'Preet tractors', 'Clutch release', 'clutch'],
    ],
    'New Holland': [['CR-14ACB', 'New Holland tractors', 'Clutch release, angular contact', 'clutch']],
    'Force Balwan': [['CR-CT1310', 'OX35, OX45', 'Clutch release', 'clutch']],
  },
}

export const fitments: Fitment[] = vehicleKinds.flatMap(({ id: kind }) =>
  Object.entries(table[kind]).flatMap(([maker, rows]) => rows.map(([no, model, use, part, qty]) => ({ kind, maker, no, model, use, part, qty }))),
)
