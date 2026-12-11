import { createRoot } from 'react-dom/client'
import { TooltipProvider } from '@qijenchen/design-system'
import BySource from './BySource'
import '../globals.css'

createRoot(document.getElementById('root')!).render(
  <TooltipProvider delayDuration={500} skipDelayDuration={300}>
    <BySource />
  </TooltipProvider>,
)
