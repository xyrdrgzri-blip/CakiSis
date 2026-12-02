import { useState } from 'react';
import { CakeSlice, Clock, MapPin, MessageCircle, ShieldAlert } from 'lucide-react';
import { BUSINESS_INFO, VERIFIED_CAKES, type CakeProduct } from '../chatbot/knowledgeBase';

interface MenuInfoViewProps {
  onAskAboutCake: (question: string) => void;
}

const SHOWCASE_PATH = '/src/assets/images/miras_cake_showcase_1796190894438.jpg';

export function MenuInfoView({ onAskAboutCake }: MenuInfoViewProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      {/* Bakery Showcase Hero Split */}
      <section className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#EAD8D0] bg-white lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-6">
          <p className="text-xs font-semibold text-[#B63B5B]">
            Verified Bakery Directory · {BUSINESS_INFO.businessName}
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#3B2621] sm:text-4xl [text-wrap:balance]">
            Eleven Cake Varieties, One Friendly Digital Sis
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5A4038] sm:text-base">
            Every product and price shown here comes strictly from Mira’s Cake verified menu. Click any cake below to ask CakeSis about its price or availability guidance.
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[#F0E1DA] pt-5 sm:grid-cols-3">
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#755B53]">
                <MapPin className="h-3.5 w-3.5 text-[#B63B5B]" aria-hidden="true" />
                Location
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#3B2621]">
                {BUSINESS_INFO.shortLocation}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#755B53]">
                <Clock className="h-3.5 w-3.5 text-[#B63B5B]" aria-hidden="true" />
                Hours
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#3B2621]">
                {BUSINESS_INFO.shortHours}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#755B53]">
                <MessageCircle className="h-3.5 w-3.5 text-[#B63B5B]" aria-hidden="true" />
                Ordering
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#3B2621]">
                {BUSINESS_INFO.orderingMethod}
              </dd>
            </div>
          </dl>
        </div>

        <div className="relative min-h-[240px] bg-[#FDF3EE] lg:col-span-6">
          {!imageError ? (
            <img
              src={SHOWCASE_PATH}
              alt="Assorted cakes on ceramic stands at Mira's Cake bakery"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FCECEF] via-[#FFF9F6] to-[#F3E2DA] p-8 text-center">
              <CakeSlice className="h-10 w-10 text-[#B63B5B]" aria-hidden="true" />
              <p className="font-display text-lg font-semibold text-[#3B2621]">
                Mira’s Cake Selection
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Verified 10-Cake Menu Grid */}
      <section aria-labelledby="cake-menu-heading">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="cake-menu-heading" className="font-display text-2xl font-bold text-[#3B2621]">
            Verified Cake Menu & Prices
          </h2>
          <span className="text-xs font-medium text-[#755B53]">
            11 cake varieties · Prices in Philippine Peso (₱)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VERIFIED_CAKES.map((cake, index) => (
            <CakeMenuCard
              key={cake.id}
              cake={cake}
              index={index}
              onAskAboutCake={onAskAboutCake}
            />
          ))}
        </div>
      </section>

      {/* Educational Prototype Limitations Notice */}
      <section
        aria-label="Prototype Limitations"
        className="rounded-2xl border border-[#EAD8D0] bg-[#FDF3EE] p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B63B5B]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-[#3B2621]">
              Prototype Scope & Limitations
            </h2>
            <ul className="mt-2 space-y-1.5 text-sm text-[#5A4038]">
              <li>
                · CakeSis is an educational virtual assistant prototype and is not connected to Mira’s Cake’s actual Facebook Messenger account.
              </li>
              <li>
                · It cannot process payments, place or confirm customer orders, or check real-time cake inventory.
              </li>
              <li>
                · Always message Mira’s Cake directly on Facebook Messenger to confirm stock, today’s opening status, and order details.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

interface CakeMenuCardProps {
  cake: CakeProduct;
  index: number;
  onAskAboutCake: (question: string) => void;
}

function CakeMenuCard({ cake, index, onAskAboutCake }: CakeMenuCardProps) {
  const [thumbError, setThumbError] = useState(false);

  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EAD8D0] bg-white transition-transform duration-150 hover:-translate-y-0.5">
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#FDF3EE]">
        {!thumbError ? (
          <img
            src={cake.imagePath}
            alt={cake.name}
            referrerPolicy="no-referrer"
            onError={() => setThumbError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#FDF3EE]">
            <CakeSlice className="h-8 w-8 text-[#B63B5B]" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#755B53]">
            <span className="tabular-nums font-medium">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="tabular-nums text-base font-bold text-[#B63B5B]">
              {cake.formattedPrice}
            </span>
          </div>
          <h3 className="font-display mt-1.5 text-lg font-semibold text-[#3B2621]">
            {cake.name}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-[#6D524A]">
            {cake.description}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F4E6E0] pt-4">
          <button
            type="button"
            onClick={() => onAskAboutCake(`How much is ${cake.name}?`)}
            className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg border border-[#E2C9C0] bg-[#FFF9F6] px-3 py-2 text-xs font-semibold text-[#3B2621] transition-colors hover:border-[#C94A6A] hover:bg-[#FCECEF] whitespace-nowrap cursor-pointer"
          >
            Ask Price
          </button>
          <button
            type="button"
            onClick={() => onAskAboutCake(`Is ${cake.name} available today?`)}
            className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg border border-[#E2C9C0] bg-white px-3 py-2 text-xs font-semibold text-[#5A4038] transition-colors hover:border-[#C94A6A] hover:bg-[#FCECEF] whitespace-nowrap cursor-pointer"
          >
            Check Availability
          </button>
        </div>
      </div>
    </article>
  );
}
