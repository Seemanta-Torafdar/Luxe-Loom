import { Link } from 'react-router-dom';
import { FAQ_ITEMS } from '@/mock/faq';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';

export function FAQPage() {
  return (
    <div className="container py-6 sm:py-10 max-w-4xl space-y-8">
      <Breadcrumb items={[{ label: 'FAQ' }]} />

      <div className="space-y-2 border-b border-borderGray pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Help Center
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest">
          Frequently Asked Questions
        </h1>
        <p className="text-sm sm:text-base text-charcoal/70">
          Everything you need to know about CNY-to-BDT pricing, Guangzhou QC, and delivery across
          Bangladesh.
        </p>
      </div>

      <div className="rounded-3xl border border-borderGray bg-white px-5 sm:px-8 py-2 shadow-card">
        <Accordion type="single" collapsible defaultValue={FAQ_ITEMS[0].id}>
          {FAQ_ITEMS.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-left">
                  <span className="inline-block w-fit rounded-full bg-ivory px-2.5 py-0.5 text-[11px] font-bold text-emeraldBrand">
                    {item.category}
                  </span>
                  <span>{item.question}</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <div className="rounded-2xl bg-ivory p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border border-borderGray">
        <div>
          <h2 className="text-base font-bold text-forest">Still have a question?</h2>
          <p className="text-sm text-charcoal/65">Our Dhaka support desk responds within hours.</p>
        </div>
        <Button asChild>
          <Link to="/contact">Contact Support</Link>
        </Button>
      </div>
    </div>
  );
}
