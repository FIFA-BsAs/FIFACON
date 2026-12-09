// This existing short link points to the pin for Pabellón Cero + Infinito.
const pavilionLink = 'https://maps.app.goo.gl/CAZsiBv36dNSc5dB7';
const pavilionLocation = '-34.5439742,-58.4403299';

export function eventMapLocation(event: { mapLocation?: string; mapUrl: string }) {
  return event.mapLocation?.trim() ?? (event.mapUrl === pavilionLink ? pavilionLocation : '');
}
