const slug = /^[a-z0-9][a-z0-9-]{0,79}$/;
export function validateEnquiry(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const get = (key) => typeof input[key] === 'string' ? input[key].trim() : '';
  const name = get('name'), city = get('city'), email = get('email'), message = get('message');
  const service = get('service'), product = get('product'), id = get('id');
  const property = get('property');
  if (!['', 'residential', 'commercial', 'other'].includes(property)) return null;
  const phone = get('phone').replace(/[.()\s-]/g, '');
  const billText = get('bill');
  const bill = billText === '' ? null : Number(billText);
  if (!/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(id)) return null;
  if (input.consent !== true || name.length < 2 || name.length > 100 || city.length < 2 || city.length > 120) return null;
  if (!/^\+?\d{10,15}$/.test(phone) || email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return null;
  if (message.length > 2000 || !slug.test(service) || (product && !slug.test(product))) return null;
  if (bill !== null && (!/^\d+$/.test(billText) || !Number.isSafeInteger(bill) || bill > 10000000)) return null;
  return { id, name, city, email, message, service, product, property, phone, bill, consent: true };
}
