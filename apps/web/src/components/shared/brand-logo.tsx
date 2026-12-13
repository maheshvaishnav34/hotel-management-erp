import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  href?: string;
  subtitle?: string;
  className?: string;
}

export function BrandLogo({
  href = '/',
  subtitle,
  className,
}: BrandLogoProps) {
  return (
    <Link href={href} className={cn('inline-flex items-center gap-2.5', className)}>
      <Image
        src="/logo.png"
        alt="Logo"
        width={140}
        height={36}
        className="h-9 w-auto object-contain"
        priority
      />
      {subtitle ? (
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {subtitle}
        </span>
      ) : null}
    </Link>
  );
}
