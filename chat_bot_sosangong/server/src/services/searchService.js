/**
 * 통합 검색 서비스 - 4개 API 동시 검색
 */
require("dotenv").config();

// 기존 MCP 클라이언트
const { fetchBizinfoList } = require("../govSupport/clients/bizinfoSupport");
const { fetchKstartupList } = require("../govSupport/clients/kstartupSupport");
const { fetchSmes24List } = require("../govSupport/clients/smes24PublicNotice");

// 소상공인 클라이언트 (신규)
const { fetchSosangongList, fetchStartupFunds } = require("../govSupport/clients/sosangongSupport");

async function searchAll({ keyword, field, region, supportType }) {
  const apiKey = process.env.PUBLIC_DATA_SERVICE_KEY || "";
  const bizinfoKey = process.env.BIZINFO_API_KEY || "";
  const smes24Key = process.env.SMES24_API_KEY || "";
  const sosangongKey = process.env.SOSANGONG_API_KEY || "";

  // 4개 API 병렬 호출
  const [bizinfo, kstartup, smes24, sosangong] = await Promise.allSettled([
    bizinfoKey ? fetchBizinfoList({
      apiKey: bizinfoKey,
      keyword: keyword || field,
      pageNo: 1,
      numOfRows: 10,
    }).catch(() => null) : Promise.resolve(null),

    apiKey ? fetchKstartupList({
      apiKey,
      keyword: keyword || field,
      pageNo: 1,
      numOfRows: 10,
    }).catch(() => null) : Promise.resolve(null),

    smes24Key ? fetchSmes24List({
      apiKey: smes24Key,
      keyword: keyword || field,
      pageNo: 1,
      numOfRows: 10,
    }).catch(() => null) : Promise.resolve(null),

    sosangongKey ? fetchSosangongList({
      apiKey: sosangongKey,
      keyword: keyword || field,
      field,
      region,
      supportType,
      pageNo: 1,
      numOfRows: 10,
    }).catch(() => null) : Promise.resolve(null),
  ]);

  const results = [];

  // 기업마당
  if (bizinfo.status === "fulfilled" && bizinfo.value?.items) {
    results.push(...bizinfo.value.items.map(item => ({ ...item, source: "기업마당" })));
  }

  // K-Startup
  if (kstartup.status === "fulfilled" && kstartup.value?.items) {
    results.push(...kstartup.value.items.map(item => ({ ...item, source: "K-Startup" })));
  }

  // 중소벤처24
  if (smes24.status === "fulfilled" && smes24.value?.items) {
    results.push(...smes24.value.items.map(item => ({ ...item, source: "중소벤처24" })));
  }

  // 소상공인
  if (sosangong.status === "fulfilled" && sosangong.value?.items) {
    results.push(...sosangong.value.items.map(item => ({ ...item, source: "소상공인진흥공단" })));
  }

  return results;
}

async function searchStartupFunds({ region, keyword }) {
  const sosangongKey = process.env.SOSANGONG_API_KEY || "";
  if (!sosangongKey) return [];

  const result = await fetchStartupFunds({
    apiKey: sosangongKey,
    region,
    keyword,
    pageNo: 1,
    numOfRows: 30,
  });

  return result?.items || [];
}

module.exports = { searchAll, searchStartupFunds };
