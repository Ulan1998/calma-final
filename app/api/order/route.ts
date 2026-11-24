import { NextRequest, NextResponse } from 'next/server'

function getErpUrl(): string {
  if (!process.env.ERP_URL) {
    throw new Error('ERP_URL is required')
  }
  return process.env.ERP_URL
}

function getErpSecret(): string {
  if (!process.env.ERP_SECRET) {
    throw new Error('ERP_SECRET is required')
  }
  return process.env.ERP_SECRET
}

const SKU_MAP: Record<string, string> = {
  'plain-micro':        'PLAIN-MICRO',
  'plain-mini':         'PLAIN-MINI',
  'plain-mid':          'PLAIN-MID',
  'plain-big':          'PLAIN-BIG',
  'plain-xl':           'PLAIN-XL',
  'filled-micro':       'FILL-MICRO',
  'chocolate':          'CHOC',
  'hotdog':             'HOTDOG',
  'curd-berry':         'CURD-BERRY',
  'vanilla':            'VANILLA',
  'curd':               'CURD',
  'curd-orange':        'CURD-ORG',
  'curd-cherry':        'CURD-CHERRY',
  'curd-apricot':       'CURD-APRICOT',
  'puff-poppy':         'PUFF-POPPY',
  'puff-bow':           'PUFF-BOW',
  'snail-raisin':       'SNAIL-RAISIN',
  'snail-walnut':       'SNAIL-WALNUT',
  'puff-danish':        'PUFF-DANISH',
  'puff-swiss':         'PUFF-SWISS',
  'soup-borsch':        'SOUP-BORSCH',
  'soup-solyanka':      'SOUP-SOL',
  'soup-lentil':        'SOUP-LENTIL',
  'soup-pea':           'SOUP-PEA',
  'soup-chicken':       'SOUP-CHICK',
  'soup-anti':          'SOUP-ANTI',
  'soup-tomyam':        'SOUP-TOMYAM',
  'dough-croissant':    'DOUGH-CROIS',
  'dough-samsa':        'DOUGH-SAMSA',
  'dough-viennese':     'DOUGH-VIEN',
  'dough-napoleon':     'DOUGH-NAP',
  'quiche-chicken':          'QUICHE-CHICK',
  'quiche-salmon':           'QUICHE-SAL',
  'dessert-cheesecake-sb':   'CAKE-SB',
  'dessert-cheesecake-oreo': 'CAKE-OREO',
  'dessert-cheesecake-ny':   'CAKE-NY',
  'dessert-choco-cake':      'CAKE-CHOC',
  'bun-white':               'BUN-WHITE',
  'bun-black':               'BUN-BLACK',
  'bun-white-70':            'BUN-WHITE-70',
  'bun-black-70':            'BUN-BLACK-70',
  'bun-white-50':            'BUN-WHITE-50',
  'bun-black-50':            'BUN-BLACK-50',
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // Transform calma-v2 payload → ERP format (matches working HTML version)
    const erpBody = {
      customerPhone:   body.phone,
      customerName:    body.name,
      customerAddress: body.notes || undefined,
      refCode:         typeof body.refCode === 'string' ? body.refCode : undefined,
      items: (body.items as { productId: string; qty: number }[]).map(i => ({
        productSku: SKU_MAP[i.productId] ?? i.productId.toUpperCase(),
        qtyKg:      i.qty,
      })),
    }

    const res = await fetch(getErpUrl(), {
      method: 'POST',
      headers: {
        'Content-Type':   'application/json',
        'x-calma-secret': getErpSecret(),
      },
      body: JSON.stringify(erpBody),
    })

    const data = await res.json().catch(() => ({}))

    if (!res.ok) {
      return NextResponse.json(
        { error: (data as { error?: string }).error ?? `Ошибка ERP (${res.status})` },
        { status: res.status },
      )
    }

    return NextResponse.json(data)
  } catch {
    return NextResponse.json({ error: 'Не удалось отправить заказ' }, { status: 500 })
  }
}
