export type WallType = "0" | "1" | "2"; // 0: Pultdach, 1: Giebelwand, 2: Rückwand

export interface WallInputData {
  id: string;
  name: string;
  type: WallType;
  L: string; // m
  B: string; // m
  HLeft: string; // m
  HRidge: string; // m
  HRight: string; // m
  addLength: string; // m
  count: string; // pcs
}

export interface WallSheetRow {
  idx: number;
  h1: number;
  h2: number;
  maxH: number;
  orderLength: number;
  totalSheets: number;
  screws20: number;
  screws35: number;
}

export interface WallCalculatedData {
  id: string;
  wallName: string;
  type: WallType;
  L: string;
  B: string;
  HLeft: string;
  HRidge: string;
  HRight: string;
  addLength: string;
  count: string;
  params: string;
  rows: WallSheetRow[];
  summary: {
    sumLength: number;
    sumSheets: number;
    sumScrews20: number;
    sumScrews35: number;
  };
}

export interface RoofInputData {
  id: string;
  name: string;
  L: string; // m (длина по скату)
  W: string; // m (длина по карнизу)
  B: string; // m (ширина листа)
  HLeft: string; // m
  HRight: string; // m
  pfettenCount: string; // pcs
  randbereichW: string; // m
  addLength: string; // m
  count: string; // pcs
}

export interface RoofCalculatedData {
  id: string;
  roofName: string;
  L: string;
  W: string;
  B: string;
  HLeft: string;
  HRight: string;
  pfettenCount: string;
  randbereichW: string;
  addLength: string;
  count: string;
  sheetLengthHypotenuse: number;
  orderLength: number;
  sheetsPerRoof: number;
  totalSheets: number;
  totalLength: number;
  screws20: number;
  screws35: number;
  params: string;
}

export type HaubeType = "Ortganghaube A - Typ 1" | "Ortganghaube B - Typ 1";

export interface HaubeInputData {
  id: string;
  type: HaubeType;
  selectedRoofId: string;
  length: string; // m
  overlap: string; // mm
  screwStep: string; // m
}

export interface HaubeCalculatedData {
  id: string;
  type: HaubeType;
  roofId: string;
  roofName: string;
  roofLength: number;
  roofCount: number;
  pieceLength: number;
  overlapMm: number;
  screwStep: number;
  sideScrewStep: number;
  piecesPerSide: number;
  totalPieces: number;
  totalLength: number;
  screws35: number;
  sidePositionText: string;
  params: string;
}

export interface SockelInputData {
  id: string;
  name: string;
  perimeter: string; // m
  profileLength: string; // m
  overlapMm: string; // mm
  cornerCount: string; // pcs
  fastenerStep: string; // m
  count: string; // pcs
}

export interface SockelCalculatedData {
  id: string;
  name: string;
  perimeter: number;
  profileLength: number;
  overlapMm: number;
  cornerCount: number;
  fastenerStep: number;
  count: number;
  piecesPerObject: number;
  totalPieces: number;
  totalLength: number;
  fastenersCount: number;
  cornersCount: number;
  params: string;
}

export interface FassadeInputData {
  id: string;
  name: string;
  length: string; // m
  height: string; // m
  cassetteWidth: string; // mm
  cassetteHeight: string; // mm
  jointMm: string; // mm
  profileVerticalStep: string; // m
  bracketStep: string; // m
  count: string; // pcs
}

export interface FassadeCalculatedData {
  id: string;
  name: string;
  length: number;
  height: number;
  cassettesHorizontal: number;
  cassettesVertical: number;
  cassettesPerFassade: number;
  totalCassettes: number;
  areaM2: number;
  verticalProfilesMeters: number;
  bracketsCount: number;
  screwsCount: number;
  params: string;
}

export type ActiveTab = "wall" | "roof" | "haube" | "sockel" | "fassade" | "summary";
