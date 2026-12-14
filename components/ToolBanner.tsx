import { Gamepad2 } from 'lucide-react';
import type { ReactNode } from 'react';

export default function ToolBanner({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="tm-banner">
      <span aria-hidden="true" className="tm-sky"><i/><i/><i/><i/><i/><i/></span>
      <div>
        <div className="tm-generation"><Gamepad2 size={19}/> Main series <span/> Gen VI–IX</div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
    </header>
  );
}
