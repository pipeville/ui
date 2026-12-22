import { useState } from 'react';
import {
  Card, CardBody, DateField, FormGrid, Menu, MenuLabel, MenuRadioGroup, MenuRadioItem, NumberField, PeriodPicker, Row, SegmentedControl, Stack, UIProvider, Button,
} from '@pipeville/ui';
import { en, pl } from '@pipeville/ui/locales';

type Language = 'en' | 'pl';
const LANGUAGES = [{ value: 'en', label: 'English' }, { value: 'pl', label: 'Polski' }] as const;
const KIT = { en: { locale: 'en-GB', messages: en }, pl: { locale: 'pl', messages: pl } };
const OWN = { en: { sold: 'Sold on', amount: 'Amount', language: 'Language', account: 'Account' }, pl: { sold: 'Data sprzedaży', amount: 'Kwota', language: 'Język', account: 'Konto' } };

// The choice is the app's: keep it in the address, a cookie or the person's settings, and pass it down.
export default function Example() {
  const [language, setLanguage] = useState<Language>('pl');
  const [sold, setSold] = useState<string | null>('2026-03-14');
  const [amount, setAmount] = useState<number | null>(123450);
  const [month, setMonth] = useState('2026-03');
  const t = OWN[language];
  return (
    <UIProvider {...KIT[language]}>
      <Card className="pv-w-full" lang={language}>
        <CardBody>
          <Stack>
            <Row justify="between" wrap>
              <SegmentedControl label={t.language} size="sm" options={[...LANGUAGES]} value={language} onChange={setLanguage} />
              <Row>
                <PeriodPicker value={month} onChange={setMonth} steppers size="sm" />
                <Menu label={t.account} trigger={() => <Button size="sm" variant="secondary">{t.account}</Button>}>
                  <MenuLabel>{t.language}</MenuLabel>
                  <MenuRadioGroup label={t.language} value={language} onValueChange={setLanguage}>
                    {LANGUAGES.map((l) => <MenuRadioItem key={l.value} value={l.value}>{l.label}</MenuRadioItem>)}
                  </MenuRadioGroup>
                </Menu>
              </Row>
            </Row>
            <FormGrid>
              <DateField label={t.sold} value={sold} onChange={setSold} clearable />
              <NumberField label={t.amount} value={amount} onChange={setAmount} scale={100} />
            </FormGrid>
          </Stack>
        </CardBody>
      </Card>
    </UIProvider>
  );
}
