import React from 'react';

const Card = ({ children, className = '', title, subtitle, footer, action }) => {
  return (
    <div className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm overflow-hidden shadow-sm transition-colors duration-200 ${className}`}>
      {(title || subtitle || action) && (
        <div className="border-b border-slate-100 dark:border-slate-800 px-5 py-4 bg-slate-50/70 dark:bg-slate-900/60 flex items-center justify-between gap-4">
          <div>
            {title && <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
      {footer && (
        <div className="border-t border-slate-100 dark:border-slate-800 px-5 py-3.5 bg-slate-50/60 dark:bg-slate-900/50">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
