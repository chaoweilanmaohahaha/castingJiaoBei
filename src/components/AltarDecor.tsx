export function AltarDecor() {
  return (
    <>
      <div className="scene-glow" aria-hidden="true" />
      <div className="lantern lantern--left" aria-hidden="true">
        <span className="lantern__string" />
        <span className="lantern__cap" />
        <span className="lantern__body" />
        <span className="lantern__cap lantern__cap--bottom" />
        <span className="lantern__tassel" />
      </div>
      <div className="lantern lantern--right" aria-hidden="true">
        <span className="lantern__string" />
        <span className="lantern__cap" />
        <span className="lantern__body" />
        <span className="lantern__cap lantern__cap--bottom" />
        <span className="lantern__tassel" />
      </div>
      <div className="plaque" aria-hidden="true">
        心诚则灵
      </div>
      <div className="altar-table" aria-hidden="true" />
      <div className="cup-shadow cup-shadow--left" aria-hidden="true" />
      <div className="cup-shadow cup-shadow--right" aria-hidden="true" />
      <div className="smoke smoke--a" aria-hidden="true" />
      <div className="smoke smoke--b" aria-hidden="true" />
      <div className="candle candle--left" aria-hidden="true">
        <span className="candle__flame" />
        <span className="candle__body" />
      </div>
      <div className="candle candle--right" aria-hidden="true">
        <span className="candle__flame" />
        <span className="candle__body" />
      </div>
      <div className="burner" aria-hidden="true">
        <span className="burner__stick burner__stick--1" />
        <span className="burner__stick burner__stick--2" />
        <span className="burner__stick burner__stick--3" />
        <span className="burner__bowl" />
      </div>
    </>
  );
}
