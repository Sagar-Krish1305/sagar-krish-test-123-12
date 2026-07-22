import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <p className="font-heading text-5xl font-bold tracking-tight text-primary">404</p>
      <div className="space-y-1">
        <h1 className="font-heading text-xl font-semibold text-foreground">Page not found</h1>
        <p className="text-sm text-muted-foreground">The page you were looking for doesn’t exist.</p>
      </div>
      <Button asChild>
        <Link to="/">Back to the queue</Link>
      </Button>
    </main>
  )
}
