interface GoogleMapsAuthErrorProps {
  title?: string
}

export default function GoogleMapsAuthError({
  title = 'Google Maps could not load',
}: GoogleMapsAuthErrorProps) {
  return (
    <div className="h-full flex items-center justify-center p-6">
      <div className="max-w-xl rounded-2xl border border-amber-300/40 bg-amber-50/95 p-6 text-left shadow-xl">
        <h2 className="text-xl font-bold text-amber-950">{title}</h2>
        <p className="mt-3 text-sm text-amber-900">
          Google rejected the Maps request for this API key. This usually means one of the
          following is missing in Google Cloud Console:
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-amber-900">
          <li>Billing is enabled on the project</li>
          <li>
            These APIs are enabled: Maps JavaScript API, Places API, Street View Static API
          </li>
          <li>
            Street View analysis also requires Street View Static API on the backend key
          </li>
          <li>
            The key allows <code className="rounded bg-amber-100 px-1">http://localhost:5173/*</code>{' '}
            under HTTP referrer restrictions
          </li>
        </ol>
        <p className="mt-4 text-xs text-amber-800">
          After fixing Google Cloud settings, restart the frontend with{' '}
          <code className="rounded bg-amber-100 px-1">npm run dev</code>.
        </p>
      </div>
    </div>
  )
}
