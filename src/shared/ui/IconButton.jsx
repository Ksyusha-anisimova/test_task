export default function IconButton({ children, className = '', ...props }) {
    return (
        <button
            className={
                'inline-flex items-center justify-center rounded-md border px-2 py-1 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 ' +
                className
            }
            {...props}
        >
            {children}
        </button>
    );
}
