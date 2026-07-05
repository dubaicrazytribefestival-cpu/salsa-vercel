import React from 'react';
import { ChevronRight } from 'lucide-react';

interface CardHoverProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: string;
  title?: string;
  description?: string;
}

const CardHover = React.forwardRef<HTMLDivElement, CardHoverProps>(
  ({ className, icon, title, description, ...props }, ref) => (
    <div
      ref={ref}
      className={`group mx-auto p-3 overflow-hidden rounded-2xl transition-all duration-300 ${className || ''}`}
      style={{ background: 'var(--charcoal-mid)', border: '1px solid rgba(255,255,255,0.07)' }}
      {...props}
    >
      <figure
        className='w-full h-28 group-hover:h-24 transition-all duration-300 rounded-xl relative overflow-hidden flex items-center justify-center'
        style={{ background: 'rgba(0,201,190,0.07)' }}
      >
        <div
          className='absolute top-0 left-0 w-full h-full opacity-0 group-hover:opacity-100 transition-all duration-300'
          style={{ background: 'linear-gradient(135deg, rgba(0,201,190,0.15) 0%, rgba(0,0,0,0) 70%)' }}
        />
        <span className='text-4xl relative z-10 group-hover:scale-110 transition-transform duration-300 inline-block'>
          {icon}
        </span>
      </figure>
      <article className='p-3 space-y-1'>
        <div className='h-1 w-8 rounded-full' style={{ background: 'var(--teal)' }} />
        <h3 className='text-base font-bold text-white'>{title}</h3>
        <p
          className='text-sm text-white/60 translate-y-2 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 pt-1 transition-all duration-300 flex gap-1 items-start'
        >
          {description}
          <ChevronRight className='w-4 h-4 flex-shrink-0 mt-0.5 text-teal-400' />
        </p>
      </article>
    </div>
  )
);

CardHover.displayName = 'CardHover';
export default CardHover;
