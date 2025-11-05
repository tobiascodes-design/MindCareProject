import React from 'react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, info: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    // You can log the error to an external service here
    this.setState({ error, info })
    // eslint-disable-next-line no-console
    console.error('Uncaught error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-red-50 p-6">
          <div className="max-w-2xl w-full bg-white border border-red-200 p-6 rounded-lg shadow">
            <h2 className="text-2xl font-semibold text-red-600 mb-2">Something went wrong</h2>
            <p className="text-sm text-muted-foreground mb-4">An unexpected error occurred while rendering the app. The details are below — please paste them when reporting issues.</p>
            <div className="text-xs font-mono text-red-800 whitespace-pre-wrap max-h-56 overflow-auto bg-red-50 p-3 rounded">
              {String(this.state.error && (this.state.error.message || this.state.error))}
              {this.state.info && this.state.info.componentStack && ('\n' + this.state.info.componentStack)}
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
