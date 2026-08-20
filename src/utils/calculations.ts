import {
  WallInputData,
  WallCalculatedData,
  WallSheetRow,
  RoofInputData,
  RoofCalculatedData,
  HaubeInputData,
  HaubeCalculatedData,
  SockelInputData,
  SockelCalculatedData,
  FassadeInputData,
  FassadeCalculatedData,
} from '../types';

export function calculateWallData(input: WallInputData): WallCalculatedData {
  const name = (input.name || 'Стена без названия').trim();
  const type = input.type;
  const L = parseFloat(input.L) || 0;
  const B = parseFloat(input.B) || 1;
  const HLeft = parseFloat(input.HLeft) || 0;
  const HRidge = parseFloat(input.HRidge) || 0;
  const HRight = parseFloat(input.HRight) || 0;
  const addLength = parseFloat(input.addLength) || 0;
  const count = Math.max(1, parseInt(input.count) || 1);

  const totalSheetsPerWall = Math.max(1, Math.ceil(L / B));
  const xRidge = L / 2;
  let sumLength = 0;
  let sumSheets = 0;
  let sumScrews20 = 0;
  let sumScrews35 = 0;
  const rows: WallSheetRow[] = [];

  for (let i = 1; i <= totalSheetsPerWall; i++) {
    let h1 = 0;
    let h2 = 0;
    let maxH = 0;
    const x1 = (i - 1) * B;
    const x2 = Math.min(i * B, L);

    if (type === "0") {
      // Pultdach
      h1 = (i === 1) ? HLeft : (HLeft - (i - 1) * ((HLeft - HRight) / (L / B)));
      h2 = Math.max(HRight, HLeft - i * ((HLeft - HRight) / (L / B)));
      maxH = Math.max(h1, h2);
    } else if (type === "1") {
      // Giebelwand
      h1 = (x1 <= xRidge) ? HLeft + x1 * ((HRidge - HLeft) / xRidge) : HRidge - (x1 - xRidge) * ((HRidge - HRight) / xRidge);
      h2 = (x2 <= xRidge) ? HLeft + x2 * ((HRidge - HLeft) / xRidge) : HRidge - (x2 - xRidge) * ((HRidge - HRight) / xRidge);
      maxH = (x1 <= xRidge && x2 >= xRidge) ? HRidge : Math.max(h1, h2);
    } else {
      // Rückwand / Rectangle
      h1 = HLeft;
      h2 = HLeft;
      maxH = HLeft;
    }

    const orderLength = Math.max(0, maxH + addLength);
    const totalSheets = count;
    const screws20 = Math.max(0, Math.ceil(orderLength * 2) - 2) * totalSheets;
    const screws35 = 10 * totalSheets;

    sumLength += orderLength * totalSheets;
    sumSheets += totalSheets;
    sumScrews20 += screws20;
    sumScrews35 += screws35;

    rows.push({
      idx: i,
      h1: parseFloat(h1.toFixed(2)),
      h2: parseFloat(h2.toFixed(2)),
      maxH: parseFloat(maxH.toFixed(2)),
      orderLength: parseFloat(orderLength.toFixed(2)),
      totalSheets,
      screws20,
      screws35,
    });
  }

  let typeDesc = "Односкатная (Pultdach)";
  if (type === "1") typeDesc = "Двухскатная (Giebelwand)";
  if (type === "2") typeDesc = "Прямоугольная (Rückwand)";

  return {
    id: input.id,
    wallName: name,
    type,
    L: input.L,
    B: input.B,
    HLeft: input.HLeft,
    HRidge: input.HRidge,
    HRight: input.HRight,
    addLength: input.addLength,
    count: input.count,
    params: `Тип: ${typeDesc}, L = ${L} м, B = ${B} м, Доп. длина = ${addLength} м, Кол-во = ${count} шт.`,
    rows,
    summary: {
      sumLength: parseFloat(sumLength.toFixed(2)),
      sumSheets,
      sumScrews20,
      sumScrews35,
    },
  };
}

export function calculateRoofData(input: RoofInputData): RoofCalculatedData {
  const name = (input.name || 'Скат крыши').trim();
  const L = parseFloat(input.L) || 0;
  const W = parseFloat(input.W) || 0;
  const B = parseFloat(input.B) || 1.035;
  const HLeft = parseFloat(input.HLeft) || 0;
  const HRight = parseFloat(input.HRight) || 0;
  const pfettenCount = Math.max(0, parseInt(input.pfettenCount) || 0);
  const randbereichW = Math.max(0, parseFloat(input.randbereichW) || 0);
  const addLength = parseFloat(input.addLength) || 0;
  const count = Math.max(1, parseInt(input.count) || 1);

  const hDiff = Math.abs(HLeft - HRight);
  const sheetLengthHypotenuse = Math.sqrt(Math.pow(L, 2) + Math.pow(hDiff, 2));
  const orderLength = Math.max(0, sheetLengthHypotenuse + addLength);

  const sheetsPerRoof = Math.max(1, Math.ceil(W / B));
  const totalSheets = sheetsPerRoof * count;
  const totalLength = orderLength * totalSheets;

  const screwsPerSheetTraufe = 5;
  const screwsPerSheetFirst = 5;
  const randbereichSheetsCount = Math.ceil(randbereichW / B);

  let screws35PerRoof = sheetsPerRoof * (screwsPerSheetTraufe + screwsPerSheetFirst);

  for (let s = 1; s <= sheetsPerRoof; s++) {
    const isRandbereich = (s <= randbereichSheetsCount) || (s > (sheetsPerRoof - randbereichSheetsCount));
    const screwsPerPfetten = isRandbereich ? 5 : 3;
    screws35PerRoof += (pfettenCount * screwsPerPfetten);
  }

  const totalScrews35 = screws35PerRoof * count;
  const overlapsPerRoof = Math.max(0, sheetsPerRoof - 1);
  const totalScrews20 = overlapsPerRoof * 16 * count;

  return {
    id: input.id,
    roofName: name,
    L: input.L,
    W: input.W,
    B: input.B,
    HLeft: input.HLeft,
    HRight: input.HRight,
    pfettenCount: input.pfettenCount,
    randbereichW: input.randbereichW,
    addLength: input.addLength,
    count: input.count,
    sheetLengthHypotenuse: parseFloat(sheetLengthHypotenuse.toFixed(2)),
    orderLength: parseFloat(orderLength.toFixed(2)),
    sheetsPerRoof,
    totalSheets,
    totalLength: parseFloat(totalLength.toFixed(2)),
    screws20: totalScrews20,
    screws35: totalScrews35,
    params: `L=${L}м, W=${W}м, B=${B}м, Koppelpfetten=${pfettenCount} шт., Randbereich=${randbereichW}м, Доп.=${addLength}м, Скатов=${count} шт.`,
  };
}

export function calculateHaubeData(
  input: HaubeInputData,
  roofs: RoofCalculatedData[]
): HaubeCalculatedData | null {
  const roofObj = roofs.find(r => r.id === input.selectedRoofId);
  if (!roofObj) return null;

  const length = parseFloat(input.length) || 4.00;
  const overlapMm = parseFloat(input.overlap) || 210;
  const screwStep = parseFloat(input.screwStep) || 1.00;
  const sideScrewStep = 0.50;

  const roofLength = roofObj.orderLength;
  const roofCount = parseInt(roofObj.count) || 1;
  const overlapM = overlapMm / 1000;

  const effectiveLength = Math.max(0.1, length - overlapM);
  const piecesPerSide = (roofLength > length) ? Math.ceil((roofLength - length) / effectiveLength) + 1 : 1;

  const totalPieces = piecesPerSide * roofCount;
  const totalLength = length * totalPieces;

  const topScrewsPerSideLine = Math.floor(roofLength / Math.max(0.1, screwStep)) + 1;
  const sideScrewsPerSideLine = Math.floor(roofLength / sideScrewStep) + 1;

  const totalScrewsPerSideLine = topScrewsPerSideLine + sideScrewsPerSideLine;
  const totalScrews35 = totalScrewsPerSideLine * roofCount;

  const sidePositionText = input.type.includes('A') ? 'Слева' : 'Справа';

  return {
    id: input.id,
    type: input.type,
    roofId: roofObj.id,
    roofName: roofObj.roofName,
    roofLength,
    roofCount,
    pieceLength: length,
    overlapMm,
    screwStep,
    sideScrewStep,
    piecesPerSide,
    totalPieces,
    totalLength: parseFloat(totalLength.toFixed(2)),
    screws35: totalScrews35,
    sidePositionText,
    params: `Тип: ${input.type} (${sidePositionText}), Крыша: "${roofObj.roofName}", L_планки = ${length} м, Нахлест = ${overlapMm} мм, Шаг верх. = ${screwStep} м, Шаг бок. = 0.5 м`,
  };
}

export function calculateSockelData(input: SockelInputData): SockelCalculatedData {
  const name = (input.name || 'Цокольный профиль').trim();
  const perimeter = parseFloat(input.perimeter) || 0;
  const profileLength = parseFloat(input.profileLength) || 2.00;
  const overlapMm = parseFloat(input.overlapMm) || 50;
  const cornerCount = parseInt(input.cornerCount) || 4;
  const fastenerStep = parseFloat(input.fastenerStep) || 0.5;
  const count = Math.max(1, parseInt(input.count) || 1);

  const overlapM = overlapMm / 1000;
  const effectiveLength = Math.max(0.1, profileLength - overlapM);
  const piecesPerObject = Math.ceil(perimeter / effectiveLength);
  const totalPieces = piecesPerObject * count;
  const totalLength = parseFloat((totalPieces * profileLength).toFixed(2));
  const fastenersCount = Math.ceil(perimeter / Math.max(0.1, fastenerStep)) * count;
  const cornersCount = cornerCount * count;

  return {
    id: input.id,
    name,
    perimeter,
    profileLength,
    overlapMm,
    cornerCount,
    fastenerStep,
    count,
    piecesPerObject,
    totalPieces,
    totalLength,
    fastenersCount,
    cornersCount,
    params: `Периметр = ${perimeter} м, L профиля = ${profileLength} м, Нахлест = ${overlapMm} мм, Углов = ${cornerCount} шт., Шаг крепежа = ${fastenerStep} м`,
  };
}

export function calculateFassadeData(input: FassadeInputData): FassadeCalculatedData {
  const name = (input.name || 'Фасад').trim();
  const length = parseFloat(input.length) || 0;
  const height = parseFloat(input.height) || 0;
  const cassetteWidth = parseFloat(input.cassetteWidth) || 1000; // mm
  const cassetteHeight = parseFloat(input.cassetteHeight) || 600; // mm
  const jointMm = parseFloat(input.jointMm) || 20; // mm
  const profileVerticalStep = parseFloat(input.profileVerticalStep) || 0.6; // m
  const bracketStep = parseFloat(input.bracketStep) || 1.0; // m
  const count = Math.max(1, parseInt(input.count) || 1);

  const cassetteW_M = (cassetteWidth + jointMm) / 1000;
  const cassetteH_M = (cassetteHeight + jointMm) / 1000;

  const cassettesHorizontal = Math.ceil(length / Math.max(0.1, cassetteW_M));
  const cassettesVertical = Math.ceil(height / Math.max(0.1, cassetteH_M));
  const cassettesPerFassade = cassettesHorizontal * cassettesVertical;
  const totalCassettes = cassettesPerFassade * count;
  const areaM2 = parseFloat((length * height * count).toFixed(2));

  const vertProfilesCount = Math.ceil(length / Math.max(0.2, profileVerticalStep)) + 1;
  const verticalProfilesMeters = parseFloat((vertProfilesCount * height * count).toFixed(2));
  const bracketsCount = (Math.ceil(height / Math.max(0.3, bracketStep)) + 1) * vertProfilesCount * count;
  const screwsCount = totalCassettes * 4 + bracketsCount * 2;

  return {
    id: input.id,
    name,
    length,
    height,
    cassettesHorizontal,
    cassettesVertical,
    cassettesPerFassade,
    totalCassettes,
    areaM2,
    verticalProfilesMeters,
    bracketsCount,
    screwsCount,
    params: `L = ${length} м, H = ${height} м, Кассета: ${cassetteWidth}x${cassetteHeight} мм (шов ${jointMm} мм), Шаг профиля = ${profileVerticalStep} м`,
  };
}
