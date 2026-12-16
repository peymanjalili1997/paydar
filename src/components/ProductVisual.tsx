import React, { useState } from 'react';
import { BatteryCharging, Headphones, Shield, Smartphone, Watch } from 'lucide-react';
import type { Article, Product } from '../utils/storeLogic';
import { resolveAssetPath } from '../utils/assetPath';

interface ProductVisualProps {
  visualType: Product['visualType'];
  image: string;
  alt: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  visualType,
  image,
  alt,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (visualType === 'image' && image && !imgFailed) {
    return (
      <img
        src={resolveAssetPath(image)}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (visualType === 'svg-case') {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FAF7F0] via-[#F4EFE3] to-[#EAE1CE] p-3 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="relative w-24 max-h-full aspect-[2/3] rounded-[20px] border-2 border-[#C89D3C]/80 bg-gradient-to-b from-[#FFFFFF] to-[#F3EDE0] shadow-[0_14px_28px_-12px_rgba(140,104,24,0.28)] flex flex-col items-center justify-between p-2.5">
          <div className="self-end w-7 h-7 rounded-lg border border-[#C89D3C]/50 bg-[#18181B]/5 flex items-center justify-center">
            <div className="w-3.5 h-3.5 rounded-full border border-[#B88928]/60" />
          </div>
          <div className="w-10 h-10 rounded-full border-[3px] border-[#C89D3C]/70 flex items-center justify-center">
            <div className="w-1 h-2.5 rounded-full bg-[#C89D3C]/70 translate-y-6" />
          </div>
          <span className="text-[8px] font-semibold tracking-wide text-[#755312]">PAYDAR</span>
        </div>
      </div>
    );
  }

  if (visualType === 'svg-powerbank') {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FBF9F4] via-[#F2ECE0] to-[#E6DBC3] p-3 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="relative w-24 max-h-full aspect-[3/4] rounded-2xl border border-[#C89D3C]/60 bg-gradient-to-br from-[#DFC27D]/35 via-[#FFFFFF] to-[#EEDEB7]/60 shadow-[0_14px_28px_-12px_rgba(120,88,18,0.24)] flex flex-col items-center justify-between p-2.5">
          <div className="w-full flex items-center justify-between text-[8px] font-semibold text-[#755312] tabular-nums">
            <span>Qi2 15W</span>
            <span>10Ah</span>
          </div>
          <div className="w-10 h-10 rounded-full border-2 border-[#B88928]/75 flex items-center justify-center bg-white/80">
            <BatteryCharging className="w-5 h-5 text-[#966D19]" strokeWidth={1.75} />
          </div>
          <div className="w-full h-1 rounded-full bg-[#18181B]/10 overflow-hidden">
            <div className="w-4/5 h-full bg-[#B88928] rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'svg-phone-ultra') {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FFFFFF] via-[#F7F3EA] to-[#EDE5D4] p-3 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="relative w-24 max-h-full aspect-[2/3] rounded-[20px] border-2 border-[#B88928]/75 bg-gradient-to-b from-[#FFFFFF] to-[#F7F5F0] shadow-[0_14px_30px_-12px_rgba(24,24,27,0.22)] flex flex-col items-center justify-between p-2.5">
          <div className="w-11 h-11 rounded-full border-2 border-[#B88928]/70 bg-[#18181B] flex items-center justify-center shadow-inner">
            <div className="grid grid-cols-2 gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3F3F46] border border-[#C89D3C]/60" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#3F3F46] border border-[#C89D3C]/60" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#3F3F46] border border-[#C89D3C]/60" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#D4B483]/80" />
            </div>
          </div>
          <div className="text-center">
            <p className="text-[8px] font-semibold tracking-wider text-[#755312]">CERAMIC</p>
            <p className="text-[7px] text-zinc-500">1-INCH OPTICS</p>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'svg-fold') {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FFFFFF] via-[#FAF6EB] to-[#EFE6D2] p-3 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="relative w-28 max-h-full aspect-[4/4.2] rounded-[18px] border-2 border-[#C89D3C]/80 bg-gradient-to-r from-[#F9F6EE] via-[#FFFFFF] to-[#F3E9D2] shadow-[0_14px_28px_-12px_rgba(140,104,24,0.25)] flex overflow-hidden p-2">
          <div className="w-1/2 h-full border-l border-[#DFC27D]/70 pl-1.5 flex flex-col justify-between">
            <div className="w-3.5 h-10 rounded-full bg-[#18181B] border border-[#C89D3C]/70 flex flex-col items-center justify-around py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4B483]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#52525B]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#52525B]" />
            </div>
            <span className="text-[7px] font-semibold text-[#755312] tracking-wider">FOLD</span>
          </div>
          <div className="w-1/2 h-full pr-1.5 flex flex-col items-center justify-center bg-gradient-to-b from-[#FAF8F3] to-[#EFE7D5] rounded-l-lg">
            <div className="w-8 h-8 rounded-full border border-[#C89D3C]/60 bg-white/80 flex items-center justify-center">
              <Smartphone className="w-4 h-4 text-[#966D19]" strokeWidth={1.6} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'svg-adapter') {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FFFFFF] via-[#FAF6EB] to-[#EDE3CD] p-3 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-3 mb-0.5">
            <span className="w-1.5 h-3.5 rounded-t-full bg-[#C89D3C]" />
            <span className="w-1.5 h-3.5 rounded-t-full bg-[#C89D3C]" />
          </div>
          <div className="w-24 rounded-2xl border-2 border-[#C89D3C]/75 bg-gradient-to-b from-[#FFFFFF] to-[#F4EFE3] shadow-[0_14px_28px_-12px_rgba(120,88,18,0.22)] p-3 flex flex-col items-center gap-2">
            <span className="text-[8px] font-bold tracking-wider text-[#755312]">65W GaN</span>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-1.5 rounded-full bg-[#27272A]" />
              <span className="w-3.5 h-1.5 rounded-full bg-[#27272A]" />
              <span className="w-4 h-2 rounded-xs border border-[#966D19] bg-[#FAF6EB]" />
            </div>
            <span className="text-[7px] text-zinc-500">ActiveShield PD</span>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'svg-cable') {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FFFFFF] via-[#FAF7F0] to-[#EDE5D4] p-3 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="relative w-24 h-24 rounded-full border-[5px] border-[#DFC27D] shadow-inner flex items-center justify-center bg-white/75">
          <div className="w-16 h-16 rounded-full border-[3px] border-dashed border-[#B88928]/70 flex flex-col items-center justify-center gap-0.5">
            <span className="text-[9px] font-extrabold text-[#755312]">240W</span>
            <span className="text-[7px] font-medium text-zinc-500">USB-C PD</span>
          </div>
          <span className="absolute -bottom-1.5 px-2 py-0.5 rounded-md bg-zinc-900 text-[#DFC27D] text-[7px] font-semibold">
            BRAIDED
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FCFAF7] to-[#EFE8D8] text-[#966D19] p-6 ${className}`}
      role="img"
      aria-label={alt}
    >
      <Smartphone className="w-10 h-10" strokeWidth={1.5} />
      <span className="text-xs font-medium text-zinc-600 text-center line-clamp-1">{alt}</span>
    </div>
  );
};

interface ArticleVisualProps {
  article: Article;
  className?: string;
}

export const ArticleVisual: React.FC<ArticleVisualProps> = ({ article, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (article.image && !imgFailed) {
    return (
      <img
        src={resolveAssetPath(article.image)}
        alt={article.title}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const icon =
    article.visualType === 'editorial-magsafe' ? (
      <Shield className="w-9 h-9 text-[#966D19]" strokeWidth={1.6} />
    ) : article.visualType === 'editorial-audio' ? (
      <Headphones className="w-9 h-9 text-[#966D19]" strokeWidth={1.6} />
    ) : article.visualType === 'editorial-battery' ? (
      <BatteryCharging className="w-9 h-9 text-[#966D19]" strokeWidth={1.6} />
    ) : (
      <Watch className="w-9 h-9 text-[#966D19]" strokeWidth={1.6} />
    );

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#FAF6EC] via-[#F4EDE0] to-[#EAE0CA] p-6 ${className}`}
      role="img"
      aria-label={article.title}
    >
      <div className="w-16 h-16 rounded-2xl bg-white/90 border border-[#DFC27D]/60 flex items-center justify-center shadow-sm">
        {icon}
      </div>
      <span className="text-xs font-medium text-[#755312]">{article.category}</span>
    </div>
  );
};
