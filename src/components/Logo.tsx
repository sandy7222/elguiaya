import React from 'react';

export const Logo: React.FC = () => (
  <span className="flex items-center gap-3 whitespace-nowrap">
    <img src="/escudo-guia-ya.png" alt="" className="w-12 h-12 rounded-full" />
    <span className="flex flex-col">
      <span className="text-xl font-extrabold tracking-tight text-white leading-tight">El <span className="text-menta">Guía</span> <span className="text-cian">YA</span></span>
      <span data-lema className="text-[0.8rem] font-medium text-menta leading-none">Tu mejor amigo de pesca</span>
    </span>
  </span>
);
