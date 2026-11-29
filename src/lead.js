import { CONTACT } from './content.js'

const EVENT = 'nekhbet:quote'

/** Scroll to the quote form, optionally pre-selecting a service. */
export function requestQuote(service) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { service } }))
  document.getElementById('contact')?.scrollIntoView({ block: 'start' })
}

const LAB_EVENT = 'nekhbet:lab'

/** Open the Inspection Lab on the 3D scene for a service. */
export function showInLab(service) {
  window.dispatchEvent(new CustomEvent(LAB_EVENT, { detail: { service } }))
  document.getElementById('inspections')?.scrollIntoView({ block: 'start' })
}

export function onShowInLab(fn) {
  const handler = (e) => fn(e.detail)
  window.addEventListener(LAB_EVENT, handler)
  return () => window.removeEventListener(LAB_EVENT, handler)
}

export function onQuoteRequest(fn) {
  const handler = (e) => fn(e.detail)
  window.addEventListener(EVENT, handler)
  return () => window.removeEventListener(EVENT, handler)
}

const LABELS = {
  service: 'Service',
  location: 'Site location',
  size: 'Site size',
  timeline: 'Timeline',
  details: 'Details',
  name: 'Name',
  phone: 'Phone',
  email: 'Email',
  company: 'Company',
}

/**
 * Sends a quote request.
 * With VITE_FORM_ENDPOINT set (e.g. a Formspree form URL) it is POSTed as JSON;
 * otherwise the visitor's email app opens with the request filled in.
 * Resolves to 'sent' or 'email'.
 */
export async function submitLead(lead) {
  const subject = `Quote request: ${lead.service} · ${lead.location}`
  const endpoint = import.meta.env.VITE_FORM_ENDPOINT
  if (endpoint) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...lead, _subject: subject }),
    })
    if (!res.ok) throw new Error(`Form service replied ${res.status}`)
    return 'sent'
  }
  const body = Object.entries(LABELS)
    .filter(([key]) => lead[key])
    .map(([key, label]) => `${label}: ${lead[key]}`)
    .join('\n')
  window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  return 'email'
}
