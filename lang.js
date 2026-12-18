/* 코코로 페이지 언어 고르기 (2026-12-06) — 접속 나라(IP)가 아니라 폰·브라우저 언어로.
 *  - 순서: 언어 링크를 눌러 고른 적 있으면 그것 > 브라우저 언어 목록에서 처음 나오는 ja/ko > 없으면 그 페이지 그대로.
 *  - 소개 페이지(<html data-page-lang>)는 원하는 언어가 다르면 그 언어 페이지로 바로 넘긴다(?c=·#get 유지).
 *  - 일본어·한국어가 아닌 브라우저(검색 로봇 포함)는 넘기지 않는다.
 *  - ?lang=ja|ko 로 강제할 수 있고, 그 선택은 저장된다.
 *  - 하위 페이지는 <html data-alt-ko="/ko/safety">처럼 짝 페이지를 적어 두면 그리로 간다(없으면 / 또는 /ko/).
 */
(function (w) {
  'use strict';
  var KEY = 'kokoro_lang';

  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(l) { try { localStorage.setItem(KEY, l); } catch (e) {} }

  function fromBrowser() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var p = String(list[i] || '').slice(0, 2).toLowerCase();
      if (p === 'ja' || p === 'ko') return p;
    }
    return null;
  }

  function pick() {
    var s = saved();
    return (s === 'ja' || s === 'ko') ? s : fromBrowser();
  }

  w.KokoroLang = { pick: pick, save: save };

  var here = document.documentElement.getAttribute('data-page-lang');
  if (!here) return;

  var forced = new URLSearchParams(location.search).get('lang');
  if (forced === 'ja' || forced === 'ko') save(forced);

  var want = pick();
  if (want && want !== here) {
    var alt = document.documentElement.getAttribute('data-alt-' + want);
    location.replace((alt || (want === 'ko' ? '/ko/' : '/')) + location.search + location.hash);
    return;
  }

  // 위쪽 언어 링크를 누르면 그 선택을 기억 — 다음에 와도 그 언어로
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[data-lang]') : null;
    if (a) save(a.getAttribute('data-lang'));
  });
})(window);
