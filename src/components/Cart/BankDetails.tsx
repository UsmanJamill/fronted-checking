'use client';
import bank from '@/data/payment.json';
import { money } from '@/lib/format';
import { useShop } from '@/store/ShopProvider';

/** Account details from src/data/payment.json. Set "sample" to false there once they are real. */
export function BankDetails({ amount }: { amount: number }) {
  const { notify } = useShop();
  const copy = (label: string, value: string) => navigator.clipboard.writeText(value.replace(/\s/g, '')).then(() => notify(`${label} copied`), () => notify('Could not copy. Please select the text instead.'));
  const row = (label: string, value: string, canCopy = false) => <div className="fc-bank__row"><dt>{label}</dt><dd>{value}{canCopy && <button type="button" onClick={() => copy(label, value)}>Copy</button>}</dd></div>;
  return (
    <div className="fc-bank">
      {bank.sample && <p className="fc-form-msg is-error"><strong>Sample details.</strong> This is not a real account. Please do not send money to it.</p>}
      <div className="fc-bank__in"><dl>{row('Bank', bank.bank)}{row('Account name', bank.accountName)}{row('Account number', bank.accountNumber, true)}{row('IBAN', bank.iban, true)}{row('Amount', `${money(amount)} + delivery`)}</dl><img src={bank.qr} width={150} height={150} alt="Payment QR code" /></div>
    </div>
  );
}
