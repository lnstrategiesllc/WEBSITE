// Mounted ball bearing catalog: UCP, UCF and UCFL in the 204 to 210 sizes.
//
// Every unit uses a standard UC2xx set-screw insert. Part numbers follow the
// industry convention:
//   UCP205     -> metric bore (25 mm)
//   UCP205-16  -> inch bore; the suffix is the bore in sixteenths of an inch (16/16 = 1")
//
// Dimensions are nominal ISO/JIS interchange values in millimetres and can vary
// slightly by brand. Load ratings are typical published values for the UC insert.

/** Inch bore suffix -> fraction label. */
export const INCH_BORES = {
  12: '3/4"', 14: '7/8"', 15: '15/16"', 16: '1"',
  18: '1-1/8"', 19: '1-3/16"', 20: '1-1/4"', 21: '1-5/16"', 22: '1-3/8"', 23: '1-7/16"',
  24: '1-1/2"', 25: '1-9/16"', 26: '1-5/8"', 27: '1-11/16"', 28: '1-3/4"',
  30: '1-7/8"', 31: '1-15/16"', 32: '2"',
};

/**
 * UC insert data by size.
 * metricBore mm, inch suffixes offered, insert width B (mm), set screw position S (mm),
 * dynamic load rating Cr (kN), static load rating C0r (kN).
 */
export const INSERTS = {
  204: { metricBore: 20, inch: [12], B: 31.0, S: 12.7, Cr: 12.8, C0r: 6.65 },
  205: { metricBore: 25, inch: [14, 15, 16], B: 34.1, S: 14.3, Cr: 14.0, C0r: 7.85 },
  206: { metricBore: 30, inch: [18, 19, 20], B: 38.1, S: 15.9, Cr: 19.5, C0r: 11.3 },
  207: { metricBore: 35, inch: [20, 21, 22, 23], B: 42.9, S: 17.5, Cr: 25.7, C0r: 15.4 },
  208: { metricBore: 40, inch: [24, 25], B: 49.2, S: 19.0, Cr: 29.1, C0r: 17.8 },
  209: { metricBore: 45, inch: [26, 27, 28], B: 49.2, S: 19.0, Cr: 32.7, C0r: 20.4 },
  210: { metricBore: 50, inch: [30, 31, 32], B: 51.6, S: 19.0, Cr: 35.1, C0r: 23.2 },
};

/** Housing series. `dims` holds nominal housing dimensions (mm) by size. */
export const SERIES = [
  {
    slug: 'ucp-pillow-block',
    prefix: 'UCP',
    housingPrefix: 'P',
    name: 'UCP Pillow Block Bearings',
    shortName: 'UCP pillow block',
    noun: 'Pillow Block',
    type: 'Pillow block (2-bolt base)',
    summary:
      'Two-bolt pillow block with a cast iron housing and a UC set-screw insert. The most common mounted bearing for conveyors, fans and shafts running parallel to a mounting surface.',
    columns: [
      ['H', 'Shaft center height'],
      ['J', 'Bolt hole spacing'],
      ['L', 'Overall length'],
      ['A', 'Base width'],
      ['H2', 'Overall height'],
      ['bolt', 'Bolt size'],
    ],
    dims: {
      204: { H: 33.3, J: 95, L: 127, A: 38, H2: 65, bolt: 'M10' },
      205: { H: 36.5, J: 105, L: 140, A: 38, H2: 70, bolt: 'M10' },
      206: { H: 42.9, J: 121, L: 165, A: 48, H2: 83, bolt: 'M14' },
      207: { H: 47.6, J: 127, L: 167, A: 48, H2: 94, bolt: 'M14' },
      208: { H: 49.2, J: 137, L: 184, A: 54, H2: 100, bolt: 'M14' },
      209: { H: 54.0, J: 146, L: 190, A: 54, H2: 108, bolt: 'M14' },
      210: { H: 57.2, J: 159, L: 206, A: 60, H2: 114, bolt: 'M16' },
    },
  },
  {
    slug: 'ucf-4-bolt-flange',
    prefix: 'UCF',
    housingPrefix: 'F',
    name: 'UCF 4-Bolt Square Flange Bearings',
    shortName: 'UCF 4-bolt flange',
    noun: '4-Bolt Flange',
    type: '4-bolt square flange',
    summary:
      'Four-bolt square flange unit for mounting on a wall or frame with the shaft perpendicular to the surface. Four bolts give the most rigid flange mount for heavier loads.',
    columns: [
      ['L', 'Flange width (square)'],
      ['J', 'Bolt hole spacing'],
      ['A', 'Overall thickness'],
      ['bolt', 'Bolt size'],
    ],
    dims: {
      204: { L: 86, J: 64, A: 33.3, bolt: 'M10' },
      205: { L: 95, J: 70, A: 35.8, bolt: 'M10' },
      206: { L: 108, J: 83, A: 40.2, bolt: 'M10' },
      207: { L: 117, J: 92, A: 44.4, bolt: 'M12' },
      208: { L: 130, J: 102, A: 51.2, bolt: 'M14' },
      209: { L: 137, J: 105, A: 52.2, bolt: 'M14' },
      210: { L: 143, J: 111, A: 54.6, bolt: 'M14' },
    },
  },
  {
    slug: 'ucfl-2-bolt-flange',
    prefix: 'UCFL',
    housingPrefix: 'FL',
    name: 'UCFL 2-Bolt Oval Flange Bearings',
    shortName: 'UCFL 2-bolt flange',
    noun: '2-Bolt Flange',
    type: '2-bolt oval (rhombic) flange',
    summary:
      'Two-bolt oval flange unit for compact mounting where space is tight. A common choice for light to medium loads on machine frames and conveyors.',
    columns: [
      ['L', 'Flange length'],
      ['J', 'Bolt hole spacing'],
      ['H', 'Flange width'],
      ['A', 'Overall thickness'],
    ],
    dims: {
      204: { L: 113, J: 90, H: 60, A: 33.3 },
      205: { L: 130, J: 99, H: 68, A: 35.8 },
      206: { L: 148, J: 117, H: 80, A: 40.2 },
      207: { L: 161, J: 130, H: 90, A: 44.4 },
      208: { L: 175, J: 144, H: 100, A: 51.2 },
      209: { L: 188, J: 148, H: 108, A: 52.2 },
      210: { L: 197, J: 157, H: 115, A: 54.6 },
    },
  },
];

const mmToIn = (mm) => (mm / 25.4).toFixed(3).replace(/0+$/, '').replace(/\.$/, '');

/** Build the full list of part numbers. */
function buildParts() {
  const parts = [];
  for (const series of SERIES) {
    for (const [sizeKey, insert] of Object.entries(INSERTS)) {
      const size = Number(sizeKey);
      const variants = [
        { suffix: '', boreLabel: `${insert.metricBore} mm`, boreMm: insert.metricBore, unit: 'metric' },
        ...insert.inch.map((s) => ({
          suffix: `-${s}`,
          boreLabel: INCH_BORES[s],
          boreMm: +(s / 16 * 25.4).toFixed(2),
          unit: 'inch',
        })),
      ];
      for (const v of variants) {
        const partNumber = `${series.prefix}${size}${v.suffix}`;
        const insertNumber = `UC${size}${v.suffix}`;
        parts.push({
          partNumber,
          slug: partNumber.toLowerCase(),
          series,
          size,
          unit: v.unit,
          bore: v.boreLabel,
          boreMm: v.boreMm,
          insertNumber,
          housingNumber: `${series.housingPrefix}${size}`,
          insert,
          dims: series.dims[size],
          // Spaced and run-together spellings buyers also type.
          aliases: [
            `${series.prefix} ${size}${v.suffix}`,
            `${series.prefix}${size}${v.suffix.replace('-', '')}`,
          ].filter((a) => a !== partNumber),
        });
      }
    }
  }
  return parts;
}

export const PARTS = buildParts();

export const partsInSeries = (slug) => PARTS.filter((p) => p.series.slug === slug);

export const relatedParts = (part) =>
  PARTS.filter(
    (p) =>
      p.partNumber !== part.partNumber &&
      ((p.series === part.series && p.size === part.size) || // other bores, same size
        (p.series !== part.series && p.insertNumber === part.insertNumber)), // same insert, other housing
  );

export { mmToIn };
