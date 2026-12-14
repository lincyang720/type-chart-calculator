import { speciesNumber } from '@/lib/teamRoster';

export default function PartyIcon({id}: {id:string}) {
  const number = Number(speciesNumber(id));
  if (!number) return null;
  const i = number - 1;
  return <span aria-hidden="true" className="tm-party-icon" data-number={number}
    style={{backgroundPosition: ((i%33)/32*100) + '% ' + (Math.floor(i/33)/31*100) + '%'}}/>;
}
