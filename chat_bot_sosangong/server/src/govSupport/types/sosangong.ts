/**
 * 소상공인시장진흥공단 API 타입
 */

export interface SosangongItem {
  BizAsstNo: string;
  BizAsstNm: string;
  SportRealmNm: string;
  SportTrgetNm: string;
  SportCn: string;
  AplyPrdCn: string;
  AplyBgngDt: string;
  AplyEndDt: string;
  SportInsttNm: string;
  SportAmt: string;
  SportTypeNm: string;
  DetailUrl: string;
  AreaNm: string;
  Refrnc: string;
}

export interface SosangongSearchParams {
  apiKey: string;
  keyword?: string;
  field?: string;
  region?: string;
  supportType?: string;
  pageNo?: number;
  numOfRows?: number;
}

export interface SosangongSearchResult {
  ok: boolean;
  totalCount: number;
  items: SosangongItem[];
  httpStatus: number;
  bodySnippet?: string;
}
