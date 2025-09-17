export default function Input({ label, error, className='', ...props }) {
    return (
        <label className="block space-y-1">
            {label && <span className="text-sm">{label}</span>}
            <input
                className={
                    'w-full rounded-lg border px-3 py-2 outline-none focus:ring ' +
                    (error ? 'border-red-500 ring-red-200 ' : 'border-slate-300 focus:ring-slate-200 ') +
                    className
                }
                {...props}
            />
            {error && <span className="text-xs text-red-600">{error}</span>}
        </label>
    );
}
