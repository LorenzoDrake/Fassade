import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import {
  WallCalculatedData,
  RoofCalculatedData,
  HaubeCalculatedData,
  SockelCalculatedData,
  FassadeCalculatedData,
} from '../types';

export async function exportAllToExcel(
  walls: WallCalculatedData[],
  roofs: RoofCalculatedData[],
  haubes: HaubeCalculatedData[],
  sockels: SockelCalculatedData[],
  fassades: FassadeCalculatedData[]
) {
  const hasWalls = walls && walls.length > 0;
  const hasRoofs = roofs && roofs.length > 0;
  const hasHaubes = haubes && haubes.length > 0;
  const hasSockels = sockels && sockels.length > 0;
  const hasFassades = fassades && fassades.length > 0;

  if (!hasWalls && !hasRoofs && !hasHaubes && !hasSockels && !hasFassades) {
    throw new Error('Сначала выполните хотя бы один расчет!');
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Trapezblech Rechner';
  workbook.lastModifiedBy = 'Trapezblech Rechner';
  workbook.created = new Date();
  workbook.modified = new Date();

  const fontHeader: Partial<ExcelJS.Font> = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
  const fontTitle: Partial<ExcelJS.Font> = { name: 'Segoe UI', size: 12, bold: true, color: { argb: 'FF1B365D' } };
  const fontSubTitle: Partial<ExcelJS.Font> = { name: 'Segoe UI', size: 10, italic: true, color: { argb: 'FF555555' } };
  const fontRegular: Partial<ExcelJS.Font> = { name: 'Segoe UI', size: 10 };
  const fontBold: Partial<ExcelJS.Font> = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF1B365D' } };
  const fontGrand: Partial<ExcelJS.Font> = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };

  const fillNavy: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1B365D' } };
  const fillZebra: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
  const fillSummary: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
  const fillGrand: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF005A9C' } };

  const borderThin: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
    left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
    bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
    right: { style: 'thin', color: { argb: 'FFD1D5DB' } },
  };

  const borderSummary: Partial<ExcelJS.Borders> = {
    top: { style: 'medium', color: { argb: 'FF1B365D' } },
    bottom: { style: 'double', color: { argb: 'FF1B365D' } },
    left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
    right: { style: 'thin', color: { argb: 'FFD1D5DB' } },
  };

  // 1. Сводный лист проекта
  const summarySheet = workbook.addWorksheet('Общий Итог Проекта');
  let cRow = 1;
  summarySheet.mergeCells(`A${cRow}:E${cRow}`);
  const summaryTitle = summarySheet.getCell(`A${cRow}`);
  summaryTitle.value = 'СВОДНАЯ СМЕТА ПРОЕКТА (TRAPEZBLECH)';
  summaryTitle.font = { name: 'Segoe UI', size: 14, bold: true, color: { argb: 'FF1B365D' } };
  cRow += 2;

  const summaryHeader = summarySheet.getRow(cRow);
  summaryHeader.values = [
    'Категория / Раздел',
    'Общая длина (м)',
    'Всего листов / штучные планки (шт.)',
    'Саморезы 4,8 x 20mm (шт.)',
    'Саморезы 4,8 x 35mm (шт.)',
  ];
  summaryHeader.height = 26;
  summaryHeader.eachCell((cell) => {
    cell.font = fontHeader;
    cell.fill = fillNavy;
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = borderThin;
  });
  cRow++;

  let allLength = 0;
  let allSheets = 0;
  let allScrews20 = 0;
  let allScrews35 = 0;

  if (hasWalls) {
    let wLength = 0, wSheets = 0, wScrews20 = 0, wScrews35 = 0;
    walls.forEach((w) => {
      wLength += w.summary.sumLength;
      wSheets += w.summary.sumSheets;
      wScrews20 += w.summary.sumScrews20;
      wScrews35 += w.summary.sumScrews35;
    });

    const wallRow = summarySheet.getRow(cRow);
    wallRow.values = ['Стены (Wall Constructor)', wLength, wSheets, wScrews20, wScrews35];
    wallRow.eachCell((cell, col) => {
      cell.font = fontRegular;
      cell.border = borderThin;
      cell.alignment = { horizontal: col === 1 ? 'left' : 'center', vertical: 'middle' };
      if (col === 2) cell.numFmt = '0.00 "м"';
    });
    allLength += wLength;
    allSheets += wSheets;
    allScrews20 += wScrews20;
    allScrews35 += wScrews35;
    cRow++;
  }

  if (hasRoofs) {
    let rLength = 0, rSheets = 0, rScrews20 = 0, rScrews35 = 0;
    roofs.forEach((r) => {
      rLength += r.totalLength;
      rSheets += r.totalSheets;
      rScrews20 += r.screws20;
      rScrews35 += r.screws35;
    });

    const roofRow = summarySheet.getRow(cRow);
    roofRow.values = ['Крыши (Roof Constructor)', rLength, rSheets, rScrews20, rScrews35];
    roofRow.eachCell((cell, col) => {
      cell.font = fontRegular;
      cell.border = borderThin;
      cell.alignment = { horizontal: col === 1 ? 'left' : 'center', vertical: 'middle' };
      if (col === 2) cell.numFmt = '0.00 "м"';
    });
    allLength += rLength;
    allSheets += rSheets;
    allScrews20 += rScrews20;
    allScrews35 += rScrews35;
    cRow++;
  }

  if (hasHaubes) {
    haubes.forEach((item) => {
      const haubeRow = summarySheet.getRow(cRow);
      haubeRow.values = [`${item.type} (${item.roofName})`, item.totalLength, item.totalPieces, '-', item.screws35];
      haubeRow.eachCell((cell, col) => {
        cell.font = fontRegular;
        cell.border = borderThin;
        cell.alignment = { horizontal: col === 1 ? 'left' : 'center', vertical: 'middle' };
        if (col === 2) cell.numFmt = '0.00 "м"';
      });
      allLength += item.totalLength;
      allSheets += item.totalPieces;
      allScrews35 += item.screws35;
      cRow++;
    });
  }

  if (hasSockels) {
    sockels.forEach((sockel) => {
      const sockelRow = summarySheet.getRow(cRow);
      sockelRow.values = [`Sockelprofil: ${sockel.name}`, sockel.totalLength, sockel.totalPieces, '-', sockel.fastenersCount];
      sockelRow.eachCell((cell, col) => {
        cell.font = fontRegular;
        cell.border = borderThin;
        cell.alignment = { horizontal: col === 1 ? 'left' : 'center', vertical: 'middle' };
        if (col === 2) cell.numFmt = '0.00 "м"';
      });
      allLength += sockel.totalLength;
      allSheets += sockel.totalPieces;
      allScrews35 += sockel.fastenersCount;
      cRow++;
    });
  }

  if (hasFassades) {
    fassades.forEach((fassade) => {
      const fassadeRow = summarySheet.getRow(cRow);
      fassadeRow.values = [`Fassade: ${fassade.name} (${fassade.areaM2} м²)`, fassade.verticalProfilesMeters, fassade.totalCassettes, '-', fassade.screwsCount];
      fassadeRow.eachCell((cell, col) => {
        cell.font = fontRegular;
        cell.border = borderThin;
        cell.alignment = { horizontal: col === 1 ? 'left' : 'center', vertical: 'middle' };
        if (col === 2) cell.numFmt = '0.00 "м"';
      });
      allLength += fassade.verticalProfilesMeters;
      allSheets += fassade.totalCassettes;
      allScrews35 += fassade.screwsCount;
      cRow++;
    });
  }

  const totalRow = summarySheet.getRow(cRow);
  totalRow.values = ['ИТОГО ПО ВСЕМУ ПРОЕКТУ:', parseFloat(allLength.toFixed(2)), allSheets, allScrews20, allScrews35];
  totalRow.height = 24;
  totalRow.eachCell((cell, col) => {
    cell.fill = fillGrand;
    cell.border = borderSummary;
    cell.alignment = { horizontal: col === 1 ? 'right' : 'center', vertical: 'middle' };
    cell.font = fontGrand;
    if (col === 2) cell.numFmt = '0.00 "м"';
  });

  summarySheet.columns = [{ width: 38 }, { width: 22 }, { width: 26 }, { width: 26 }, { width: 26 }];

  // 2. Лист Стены
  if (hasWalls) {
    const wallSheet = workbook.addWorksheet('Расчет Стен');
    let currentRow = 1;
    wallSheet.mergeCells(`A${currentRow}:H${currentRow}`);
    wallSheet.getCell(`A${currentRow}`).value = 'ПОДРОБНЫЙ РАСЧЕТ СТЕН';
    wallSheet.getCell(`A${currentRow}`).font = { name: 'Segoe UI', size: 14, bold: true, color: { argb: 'FF1B365D' } };
    currentRow += 2;

    walls.forEach((wall) => {
      wallSheet.mergeCells(`A${currentRow}:H${currentRow}`);
      wallSheet.getCell(`A${currentRow}`).value = `ОБЪЕКТ / СТЕНА: ${wall.wallName.toUpperCase()}`;
      wallSheet.getCell(`A${currentRow}`).font = fontTitle;
      currentRow++;

      wallSheet.mergeCells(`A${currentRow}:H${currentRow}`);
      wallSheet.getCell(`A${currentRow}`).value = `Параметры: ${wall.params}`;
      wallSheet.getCell(`A${currentRow}`).font = fontSubTitle;
      currentRow += 2;

      const headerRow = wallSheet.getRow(currentRow);
      headerRow.values = [
        '№ листа',
        'Высота L (м)',
        'Высота R (м)',
        'Макс. H (м)',
        'Заказываемая длина (м)',
        'Кол-во (шт.)',
        '4,8 x 20mm (шт.)',
        '4,8 x 35mm (шт.)',
      ];
      headerRow.height = 28;
      headerRow.eachCell((cell) => {
        cell.font = fontHeader;
        cell.fill = fillNavy;
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        cell.border = borderThin;
      });
      currentRow++;

      wall.rows.forEach((r, rIdx) => {
        const row = wallSheet.getRow(currentRow);
        row.values = [r.idx, r.h1, r.h2, r.maxH, r.orderLength, r.totalSheets, r.screws20, r.screws35];
        row.eachCell((cell, colNumber) => {
          cell.font = fontRegular;
          cell.border = borderThin;
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
          if (rIdx % 2 === 1) cell.fill = fillZebra;
          if (colNumber >= 2 && colNumber <= 5) cell.numFmt = '0.00';
        });
        currentRow++;
      });

      const sumRow = wallSheet.getRow(currentRow);
      sumRow.values = [
        'ИТОГО ПО СТЕНЕ:',
        '',
        '',
        '',
        wall.summary.sumLength,
        wall.summary.sumSheets,
        wall.summary.sumScrews20,
        wall.summary.sumScrews35,
      ];
      wallSheet.mergeCells(`A${currentRow}:D${currentRow}`);
      sumRow.eachCell((cell, colNumber) => {
        cell.font = fontBold;
        cell.fill = fillSummary;
        cell.border = borderSummary;
        cell.alignment = { horizontal: colNumber === 1 ? 'right' : 'center', vertical: 'middle' };
        if (colNumber === 5) cell.numFmt = '0.00 "м"';
      });
      sumRow.height = 22;
      currentRow += 3;
    });

    wallSheet.columns = [
      { width: 12 },
      { width: 18 },
      { width: 18 },
      { width: 18 },
      { width: 32 },
      { width: 22 },
      { width: 28 },
      { width: 28 },
    ];
  }

  // 3. Лист Крыши
  if (hasRoofs) {
    const roofSheet = workbook.addWorksheet('Расчет Крыш');
    let currentRow = 1;
    roofSheet.mergeCells(`A${currentRow}:G${currentRow}`);
    roofSheet.getCell(`A${currentRow}`).value = 'ПОДРОБНЫЙ РАСЧЕТ КРЫШ';
    roofSheet.getCell(`A${currentRow}`).font = { name: 'Segoe UI', size: 14, bold: true, color: { argb: 'FF1B365D' } };
    currentRow += 2;

    roofs.forEach((roof) => {
      roofSheet.mergeCells(`A${currentRow}:G${currentRow}`);
      roofSheet.getCell(`A${currentRow}`).value = `ОБЪЕКТ / СКАТ: ${roof.roofName.toUpperCase()}`;
      roofSheet.getCell(`A${currentRow}`).font = fontTitle;
      currentRow++;

      roofSheet.mergeCells(`A${currentRow}:G${currentRow}`);
      roofSheet.getCell(`A${currentRow}`).value = `Параметры: ${roof.params}`;
      roofSheet.getCell(`A${currentRow}`).font = fontSubTitle;
      currentRow += 2;

      const headerRow = roofSheet.getRow(currentRow);
      headerRow.values = [
        'Гипотенуза (м)',
        'Заказываемая длина (м)',
        'Листов на скат (шт.)',
        'Всего листов (шт.)',
        'Общая длина (м)',
        'Überlappung 4,8 x 20mm (шт.)',
        'Koppelpfetten 4,8 x 35mm (шт.)',
      ];
      headerRow.height = 28;
      headerRow.eachCell((cell) => {
        cell.font = fontHeader;
        cell.fill = fillNavy;
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        cell.border = borderThin;
      });
      currentRow++;

      const dataRow = roofSheet.getRow(currentRow);
      dataRow.values = [
        roof.sheetLengthHypotenuse,
        roof.orderLength,
        roof.sheetsPerRoof,
        roof.totalSheets,
        roof.totalLength,
        roof.screws20,
        roof.screws35,
      ];
      dataRow.eachCell((cell, colNumber) => {
        cell.font = fontRegular;
        cell.border = borderThin;
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        if (colNumber === 1 || colNumber === 2 || colNumber === 5) cell.numFmt = '0.00';
      });
      currentRow += 3;
    });

    roofSheet.columns = [
      { width: 22 },
      { width: 30 },
      { width: 20 },
      { width: 20 },
      { width: 20 },
      { width: 28 },
      { width: 28 },
    ];
  }

  // 4. Лист Ortganghaube
  if (hasHaubes) {
    const haubeSheet = workbook.addWorksheet('Расчет Ortganghaube');
    let currentRow = 1;
    haubeSheet.mergeCells(`A${currentRow}:H${currentRow}`);
    haubeSheet.getCell(`A${currentRow}`).value = 'ПОДРОБНЫЙ РАСЧЕТ ORTGANGHAUBE (A/B - TYP 1)';
    haubeSheet.getCell(`A${currentRow}`).font = { name: 'Segoe UI', size: 14, bold: true, color: { argb: 'FF1B365D' } };
    currentRow += 2;

    haubes.forEach((item) => {
      haubeSheet.mergeCells(`A${currentRow}:H${currentRow}`);
      haubeSheet.getCell(`A${currentRow}`).value = `ЭЛЕМЕНТ: ${item.type.toUpperCase()}`;
      haubeSheet.getCell(`A${currentRow}`).font = fontTitle;
      currentRow++;

      haubeSheet.mergeCells(`A${currentRow}:H${currentRow}`);
      haubeSheet.getCell(`A${currentRow}`).value = `Параметры: ${item.params}`;
      haubeSheet.getCell(`A${currentRow}`).font = fontSubTitle;
      currentRow += 2;

      const headerRow = haubeSheet.getRow(currentRow);
      headerRow.values = [
        'Привязано к крыше',
        'Сторона здания',
        'Длина ската (м)',
        'Длина планки (м)',
        'Планок на 1 линию (шт.)',
        'Всего планок (шт.)',
        'Общая длина (м)',
        'Всего саморезов 4,8 x 35mm (шт.)',
      ];
      headerRow.height = 28;
      headerRow.eachCell((cell) => {
        cell.font = fontHeader;
        cell.fill = fillNavy;
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        cell.border = borderThin;
      });
      currentRow++;

      const dataRow = haubeSheet.getRow(currentRow);
      dataRow.values = [
        item.roofName,
        item.sidePositionText,
        item.roofLength,
        item.pieceLength,
        item.piecesPerSide,
        item.totalPieces,
        item.totalLength,
        item.screws35,
      ];
      dataRow.eachCell((cell, colNumber) => {
        cell.font = fontRegular;
        cell.border = borderThin;
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        if (colNumber === 3 || colNumber === 4 || colNumber === 7) cell.numFmt = '0.00';
      });
      currentRow += 3;
    });

    haubeSheet.columns = [
      { width: 24 },
      { width: 18 },
      { width: 18 },
      { width: 18 },
      { width: 26 },
      { width: 22 },
      { width: 20 },
      { width: 30 },
    ];
  }

  // 5. Лист Sockelprofil
  if (hasSockels) {
    const sockelSheet = workbook.addWorksheet('Расчет Sockelprofil');
    let currentRow = 1;
    sockelSheet.mergeCells(`A${currentRow}:G${currentRow}`);
    sockelSheet.getCell(`A${currentRow}`).value = 'ПОДРОБНЫЙ РАСЧЕТ ЦОКОЛЬНОГО ПРОФИЛЯ (SOCKELPROFIL)';
    sockelSheet.getCell(`A${currentRow}`).font = { name: 'Segoe UI', size: 14, bold: true, color: { argb: 'FF1B365D' } };
    currentRow += 2;

    sockels.forEach((sockel) => {
      sockelSheet.mergeCells(`A${currentRow}:G${currentRow}`);
      sockelSheet.getCell(`A${currentRow}`).value = `ОБЪЕКТ: ${sockel.name.toUpperCase()}`;
      sockelSheet.getCell(`A${currentRow}`).font = fontTitle;
      currentRow++;

      sockelSheet.mergeCells(`A${currentRow}:G${currentRow}`);
      sockelSheet.getCell(`A${currentRow}`).value = `Параметры: ${sockel.params}`;
      sockelSheet.getCell(`A${currentRow}`).font = fontSubTitle;
      currentRow += 2;

      const headerRow = sockelSheet.getRow(currentRow);
      headerRow.values = [
        'Периметр (м)',
        'Длина 1 планки (м)',
        'Нахлест (мм)',
        'Планок на объект (шт.)',
        'Всего планок (шт.)',
        'Общая длина (м)',
        'Крепеж/Дюбели (шт.)',
      ];
      headerRow.height = 28;
      headerRow.eachCell((cell) => {
        cell.font = fontHeader;
        cell.fill = fillNavy;
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        cell.border = borderThin;
      });
      currentRow++;

      const dataRow = sockelSheet.getRow(currentRow);
      dataRow.values = [
        sockel.perimeter,
        sockel.profileLength,
        sockel.overlapMm,
        sockel.piecesPerObject,
        sockel.totalPieces,
        sockel.totalLength,
        sockel.fastenersCount,
      ];
      dataRow.eachCell((cell, colNumber) => {
        cell.font = fontRegular;
        cell.border = borderThin;
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        if (colNumber === 1 || colNumber === 2 || colNumber === 6) cell.numFmt = '0.00';
      });
      currentRow += 3;
    });

    sockelSheet.columns = [
      { width: 18 },
      { width: 22 },
      { width: 18 },
      { width: 24 },
      { width: 20 },
      { width: 20 },
      { width: 24 },
    ];
  }

  // 6. Лист Fassade
  if (hasFassades) {
    const fassadeSheet = workbook.addWorksheet('Расчет Fassade');
    let currentRow = 1;
    fassadeSheet.mergeCells(`A${currentRow}:H${currentRow}`);
    fassadeSheet.getCell(`A${currentRow}`).value = 'ПОДРОБНЫЙ РАСЧЕТ НАВЕСНОГО ФАСАДА (FASSADE)';
    fassadeSheet.getCell(`A${currentRow}`).font = { name: 'Segoe UI', size: 14, bold: true, color: { argb: 'FF1B365D' } };
    currentRow += 2;

    fassades.forEach((fassade) => {
      fassadeSheet.mergeCells(`A${currentRow}:H${currentRow}`);
      fassadeSheet.getCell(`A${currentRow}`).value = `ОБЪЕКТ: ${fassade.name.toUpperCase()}`;
      fassadeSheet.getCell(`A${currentRow}`).font = fontTitle;
      currentRow++;

      fassadeSheet.mergeCells(`A${currentRow}:H${currentRow}`);
      fassadeSheet.getCell(`A${currentRow}`).value = `Параметры: ${fassade.params}`;
      fassadeSheet.getCell(`A${currentRow}`).font = fontSubTitle;
      currentRow += 2;

      const headerRow = fassadeSheet.getRow(currentRow);
      headerRow.values = [
        'Размеры LxH (м)',
        'Площадь (м²)',
        'По гориз. (шт.)',
        'По верт. (шт.)',
        'Всего кассет (шт.)',
        'Профиль верт. (м)',
        'Кронштейны (шт.)',
        'Саморезы (шт.)',
      ];
      headerRow.height = 28;
      headerRow.eachCell((cell) => {
        cell.font = fontHeader;
        cell.fill = fillNavy;
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        cell.border = borderThin;
      });
      currentRow++;

      const dataRow = fassadeSheet.getRow(currentRow);
      dataRow.values = [
        `${fassade.length} x ${fassade.height}`,
        fassade.areaM2,
        fassade.cassettesHorizontal,
        fassade.cassettesVertical,
        fassade.totalCassettes,
        fassade.verticalProfilesMeters,
        fassade.bracketsCount,
        fassade.screwsCount,
      ];
      dataRow.eachCell((cell) => {
        cell.font = fontRegular;
        cell.border = borderThin;
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      });
      currentRow += 3;
    });

    fassadeSheet.columns = [
      { width: 18 },
      { width: 18 },
      { width: 18 },
      { width: 18 },
      { width: 22 },
      { width: 22 },
      { width: 20 },
      { width: 20 },
    ];
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const dateStr = new Date().toISOString().split('T')[0];
  saveAs(new Blob([buffer]), `Trapezblech_Расчет_${dateStr}.xlsx`);
}
