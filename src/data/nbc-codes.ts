/*
 * What the letters in NBC bearing numbers mean, from the "Supplementary Information" pages of the NBC Product Range
 * Book (February 2023). The wording is tidied for reading; the meanings are NBC's. LH1A, which the book lists without
 * a meaning, is left out.
 */

export interface Code {
  code: string
  meaning: string
}

export const cageCodes: Code[] = [
  { code: 'CC', meaning: 'Steel cage' },
  { code: 'ETN9', meaning: 'Polyamide plastic cage' },
  { code: 'M', meaning: 'Brass cage' },
  { code: 'MB', meaning: 'Machined brass cage' },
  { code: 'P', meaning: 'Polyamide plastic cage' },
  { code: 'PMC', meaning: 'Plastic cage' },
  { code: 'TN', meaning: 'Polyamide plastic cage' },
]

export const prefixCodes: Code[] = [
  { code: 'AST', meaning: 'One of the components is carbonitrided' },
  { code: 'ASTBG', meaning: 'Both of the components are carbonitrided' },
  { code: 'AU', meaning: 'Angular unit' },
  { code: 'BB', meaning: 'Ball bearing with a non-standard boundary dimension' },
  { code: 'CR', meaning: 'Clutch release bearing; or creep resistance, with a single-side O-ring on the outer race' },
  { code: 'EMB', meaning: 'One-piece, inner ring piloted, machined brass cage; high performance' },
  { code: 'H', meaning: 'Pressed steel cage (snap type), hardened' },
  { code: 'HM', meaning: 'Martensite hardened bearing or component' },
  { code: 'JHM', meaning: 'Inch series bearing with a metric dimension, with a martensite hardened component' },
  { code: 'JLM', meaning: 'Light-medium inch series bearing with a metric dimension' },
  { code: 'JM', meaning: 'Medium inch series bearing with a metric dimension' },
  { code: 'JPU', meaning: 'Joint pulley unit' },
  { code: 'LM', meaning: 'Light-medium inch series taper roller bearing' },
  { code: 'LS', meaning: 'Light series inch bearing' },
  { code: 'M', meaning: 'Medium series inch bearing' },
  { code: 'ML', meaning: 'High-precision angular contact bearing for high speed' },
  { code: 'MS', meaning: 'Angular contact bearing, inch series' },
  { code: 'MSN', meaning: 'Short single-rib inner ring with a side plate' },
  { code: 'MUB', meaning: 'Double-rib inner ring with special features' },
  { code: 'RLS', meaning: 'Deep groove ball bearing, inch series' },
  { code: 'SP', meaning: 'Standard bearing with a different outside diameter or width from the original number' },
  { code: 'T', meaning: 'Taper roller thrust bearing' },
  { code: 'TM', meaning: 'Long-life special heat treatment, one ring' },
  { code: 'TMB', meaning: 'Long-life special heat treatment, both rings' },
  { code: 'TS2', meaning: 'Stabilised for temperatures over 160 °C' },
  { code: 'TU', meaning: 'Taper unit' },
  { code: 'UC', meaning: 'Unit bearing with set screw locking' },
  { code: 'UCF', meaning: 'Four-bolt flange unit' },
  { code: 'UCFL', meaning: 'Two-bolt flange unit' },
  { code: 'UCP', meaning: 'Pillow block unit with set screw locking' },
]

/** Letters that name the design of a cylindrical roller or plain bearing. The book prints these with the suffixes. */
export const designCodes: Code[] = [
  { code: 'N', meaning: 'Cylindrical roller, single row; two-lip outer ring, one-lip inner ring' },
  { code: 'NF', meaning: 'Cylindrical roller; double-lip inner ring, single-lip outer ring' },
  { code: 'NH', meaning: 'Cylindrical roller, single row; two-lip outer ring, one-lip inner ring with a stabilising ring' },
  { code: 'NJ', meaning: 'Cylindrical roller, single row; two-lip outer ring, one-lip inner ring' },
  { code: 'NJK', meaning: 'Full complement cylindrical roller' },
  { code: 'NN', meaning: 'Cylindrical roller, double row; no flanges on the outer ring' },
  { code: 'NU', meaning: 'Cylindrical roller, single row; no flanges on the inner ring' },
  { code: 'NUP', meaning: 'Cylindrical roller, single row; one flange on the inner ring, with a retaining ring' },
  { code: 'RNU', meaning: 'Cylindrical roller bearing without an inner ring' },
  { code: 'GE', meaning: 'Metric spherical plain bearing' },
]

export const suffixCodes: Code[] = [
  { code: 'ABS', meaning: 'For anti-lock braking systems' },
  { code: 'B', meaning: 'Rolling element guidance different from the standard design' },
  { code: 'B2', meaning: 'With bush' },
  { code: 'C', meaning: 'Contact angle of 15° (angular contact ball bearings)' },
  { code: 'C3', meaning: 'Radial internal clearance greater than normal' },
  { code: 'C4', meaning: 'Radial internal clearance greater than C3' },
  { code: 'CS', meaning: 'Average internal clearance, given in microns (0.001 mm)' },
  { code: 'E', meaning: 'Extra life' },
  { code: 'ES', meaning: 'Lubrication holes and annular groove' },
  { code: 'F', meaning: 'Machined steel or special cast iron cage; a figure after F marks the design or material' },
  { code: 'FC', meaning: 'Full complement' },
  { code: 'K', meaning: 'Tapered bore, taper 1:12' },
  { code: 'KIT', meaning: 'Kit' },
  { code: 'L', meaning: 'Machined light alloy cage; a figure after L marks the design or material' },
  { code: 'LBR', meaning: 'Machined light alloy cage, centred on the inner ring' },
  { code: 'LH', meaning: 'Rubber seal on one side; low-friction contact seal with a double lip' },
  { code: 'LLH', meaning: 'Rubber seals on both sides' },
  { code: 'LLU', meaning: 'Rubber seals on both sides' },
  { code: 'LLUA', meaning: 'Polyacrylic friction seal, −15 °C to +150 °C' },
  { code: 'LLV', meaning: 'Low-friction synthetic rubber contact seal with a triple lip, both sides' },
  { code: 'LU', meaning: 'Rubber seal on one side' },
  { code: 'N', meaning: 'Groove for a snap ring' },
  { code: 'NR', meaning: 'Groove with a snap ring' },
  { code: 'P6', meaning: 'Dimensional and geometrical tolerances to class P6' },
  { code: 'PX1', meaning: 'Special tolerance' },
  { code: 'RO', meaning: 'Bearing without a chamfer' },
  { code: 'RS', meaning: 'Rubber seal on one side' },
  { code: 'RSS', meaning: 'Rubber seals on both sides' },
  { code: 'S', meaning: 'Guide surface with a lubricating groove' },
  { code: 'SC', meaning: 'Self-centring' },
  { code: 'SPL', meaning: 'Low-torque bearing' },
  { code: 'T2XLL', meaning: 'Special polyamide cage for sealed ball bearings' },
  { code: 'W', meaning: 'Bearing without a relubrication facility' },
  { code: 'W33', meaning: 'Annular groove and three lubrication holes in the outer ring, for spherical roller bearings' },
  { code: 'WOS', meaning: 'With oil seal' },
  { code: 'X', meaning: 'Boundary dimensions altered to conform to ISO standards; or a cylindrical runner surface on support rollers' },
  { code: 'Z', meaning: 'Metal shield on one side' },
  { code: 'ZZ', meaning: 'Metal shields on both sides' },
]
