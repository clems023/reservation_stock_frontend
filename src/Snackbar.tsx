type SnackbarProps = {
  type: 'success' | 'error'
  message: string
  onClose: () => void
}

export function Snackbar({ type, message, onClose }: SnackbarProps) {
  return (
    <div
      className={`snackbar snackbar-${type}`}
      role={type === 'error' ? 'alert' : 'status'}
    >
      <p>{message}</p>
      <button type="button" aria-label="Fermer" onClick={onClose}>
        <span aria-hidden="true">×</span>
      </button>
    </div>
  )
}
