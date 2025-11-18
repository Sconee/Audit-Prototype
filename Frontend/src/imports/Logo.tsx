import svgPaths from "./svg-9xfnv8z5gd";

/**
 * @figmaAssetKey 5d8727fdcbba12d70bbbc04ceb7fe804396518d0
 */
function Logo({ className, showText = true }: { className?: string; showText?: boolean }) {
  return (
    <div className={className} data-name="Logo">
      <div className="[grid-area:1_/_1] box-border content-stretch flex flex-col items-center justify-center p-[10px] relative shrink-0 w-full">
        <div className="box-border content-stretch flex flex-col items-center overflow-clip relative shrink-0 w-full" data-name="Simplification">
          <div className="relative shrink-0 w-full aspect-[182/74] max-w-[182px]" data-name="Vector">
            <svg className="block size-full" fill="none" preserveAspectRatio="xMidYMid meet" viewBox="0 0 182 74">
              <path d={svgPaths.p186adb00} fill="var(--fill-0, #3C3C3C)" id="Vector" />
            </svg>
          </div>
          <div className="relative shrink-0 w-full aspect-[238/47] max-w-[238px] -mt-4" data-name="Vector">
            <svg className="block size-full" fill="none" preserveAspectRatio="xMidYMid meet" viewBox="0 0 238 47">
              <path d={svgPaths.p3c47c800} fill="var(--fill-0, black)" id="Vector" />
            </svg>
          </div>
        </div>
      </div>
      {showText && (
        <div className="[grid-area:2_/_1] box-border content-stretch flex items-center justify-center p-[10px] relative shrink-0 w-full">
          <p className="font-['K2D',sans-serif] not-italic relative shrink-0 text-black text-nowrap whitespace-pre" style={{ fontSize: 'clamp(24px, 5vw, 48px)', fontWeight: 800, lineHeight: '1.2' }}>HAKIKISHA</p>
        </div>
      )}
    </div>
  );
}

export default function Logo1({ showText = true }: { showText?: boolean }) {
  return <Logo showText={showText} className="grid grid-cols-1 grid-rows-[auto_auto] relative size-full" />;
}