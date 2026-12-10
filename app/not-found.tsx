import type { Metadata } from 'next'
import NotFoundContent from './_components/NotFoundContent'

export const metadata: Metadata = {
  title: 'Página no encontrada | HotelliBI',
  robots: { index: false },
}

export default function NotFound() {
  return <NotFoundContent />
}
