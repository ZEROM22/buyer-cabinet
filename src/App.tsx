import order from './data/order.json'

// Stage 0 placeholder: proves that the build, the base path and the PDF link work on the host.
export function App() {
  const invoiceHref = `${import.meta.env.BASE_URL}${order.invoice.filename}`

  return (
    <main>
      <h1>Заявка № {order.number}</h1>
      <p>Кабинет покупателя в разработке.</p>
      <a href={invoiceHref} download={`${order.invoice.number}.pdf`}>
        Скачать счёт (PDF)
      </a>
    </main>
  )
}
