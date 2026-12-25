import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/productData';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="duvidas" className="py-16 lg:py-24 bg-[#F8FAFC]">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <div>
          <p className="text-sm font-medium text-[#4338CA]">Dúvidas frequentes</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1120]">
            Antes de instalar o NextCore PDV
          </h2>
        </div>

        <div className="mt-8 border-t border-slate-200 divide-y divide-slate-200">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
                >
                  <span className="text-base font-semibold text-[#0B1120] group-hover:text-[#4338CA] transition-colors">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#4338CA]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 pr-8 text-[15px] text-slate-600 leading-relaxed">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
