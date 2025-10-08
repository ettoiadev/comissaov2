import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Sale, Payment } from './types';
import { fetchSales, addSale, deleteSale, addPayment, deletePayment } from './src/services/salesService';

// --- Helper Functions ---

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const parseBRLCurrency = (value: string): number => {
  if (!value) return 0;
  const numberString = value.replace(/R\$\s*|\./g, '').replace(',', '.');
  return parseFloat(numberString) || 0;
};

const formatBRLCurrencyInput = (value: string): string => {
  if (!value) return '';
  const digitsOnly = value.replace(/\D/g, '');
  if (digitsOnly === '') return '';

  const numberValue = parseInt(digitsOnly, 10) / 100;
  return numberValue.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};


// --- Helper Components ---

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => (
  <div className={`bg-white shadow-sm rounded-xl p-6 border border-slate-200/80 ${className}`}>
    {children}
  </div>
);

// --- Icons ---
const MinusIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" />
    </svg>
);

const PlusIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
);

const PayIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" fill="currentColor" {...props}>
        <path d="M320 48C306.7 48 296 58.7 296 72L296 84L294.2 84C257.6 84 228 113.7 228 150.2C228 183.6 252.9 211.8 286 215.9L347 223.5C352.1 224.1 356 228.5 356 233.7C356 239.4 351.4 243.9 345.8 243.9L272 244C256.5 244 244 256.5 244 272C244 287.5 256.5 300 272 300L296 300L296 312C296 325.3 306.7 336 320 336C333.3 336 344 325.3 344 312L344 300L345.8 300C382.4 300 412 270.3 412 233.8C412 200.4 387.1 172.2 354 168.1L293 160.5C287.9 159.9 284 155.5 284 150.3C284 144.6 288.6 140.1 294.2 140.1L360 140C375.5 140 388 127.5 388 112C388 96.5 375.5 84 360 84L344 84L344 72C344 58.7 333.3 48 320 48zM141.3 405.5L98.7 448L64 448C46.3 448 32 462.3 32 480L32 544C32 561.7 46.3 576 64 576L384.5 576C413.5 576 441.8 566.7 465.2 549.5L591.8 456.2C609.6 443.1 613.4 418.1 600.3 400.3C587.2 382.5 562.2 378.7 544.4 391.8L424.6 480L312 480C298.7 480 288 469.3 288 456C288 442.7 298.7 432 312 432L384 432C401.7 432 416 417.7 416 400C416 382.3 401.7 368 384 368L231.8 368C197.9 368 165.3 381.5 141.3 405.5z"/>
    </svg>
);


interface CommissionControlsProps {
  percentage: number;
  setPercentage: (value: number) => void;
}

const CommissionControls: React.FC<CommissionControlsProps> = ({ percentage, setPercentage }) => {
    const step = 0.5;
    const min = 0;
    const max = 100;

    const handleValueChange = (newPercentage: number) => {
        const clampedValue = Math.max(min, Math.min(max, newPercentage));
        const finalValue = parseFloat(clampedValue.toPrecision(15));
        setPercentage(finalValue);
    };

    return (
        <Card className="bg-blue-50 border-blue-200/80">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Configurar Comissão</h2>
            <div>
                <label htmlFor="commission-number" className="block mb-2 text-sm font-medium text-slate-600">
                    Porcentagem da comissão (%)
                </label>
                <div className="relative flex">
                    <input
                        type="number"
                        id="commission-number"
                        min={min}
                        max={max}
                        step={step}
                        value={percentage}
                        onChange={(e) => setPercentage(parseFloat(e.target.value) || 0)}
                        onBlur={(e) => handleValueChange(parseFloat(e.target.value) || 0)}
                        className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none flex-grow bg-slate-100 border-slate-200 text-slate-800 text-sm rounded-l-lg focus:z-10 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 block p-2.5 transition-colors border-r-0"
                    />
                    <button
                        type="button"
                        onClick={() => handleValueChange(percentage - step)}
                        aria-label="Diminuir comissão"
                        className="bg-slate-200 p-2.5 border-y border-l border-slate-200 text-slate-600 hover:bg-slate-300 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:z-10 relative"
                    >
                        <MinusIcon className="w-4 h-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleValueChange(percentage + step)}
                        aria-label="Aumentar comissão"
                        className="bg-slate-200 p-2.5 border border-slate-200 rounded-r-lg text-slate-600 hover:bg-slate-300 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:z-10 relative"
                    >
                        <PlusIcon className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </Card>
    );
};


interface AddSaleFormProps {
    onAddSale: (orderNumber: string, saleValue: number, saleDate: string) => void;
}

const AddSaleForm: React.FC<AddSaleFormProps> = ({ onAddSale }) => {
    const [orderNumber, setOrderNumber] = useState('');
    const [saleValue, setSaleValue] = useState('');
    const [saleDate, setSaleDate] = useState(new Date().toISOString().split('T')[0]);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const parsedSaleValue = parseBRLCurrency(saleValue);

        if (!orderNumber.trim() || isNaN(parsedSaleValue) || parsedSaleValue <= 0 || !saleDate) {
            setError('Por favor, preencha todos os campos com valores válidos.');
            return;
        }

        onAddSale(orderNumber, parsedSaleValue, saleDate);
        setOrderNumber('');
        setSaleValue('');
        setSaleDate(new Date().toISOString().split('T')[0]);
        setError(null);
    };

    return (
        <Card className="bg-violet-50 border-violet-200/80">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Adicionar Nova Venda</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="orderNumber" className="block mb-2 text-sm font-medium text-slate-600">Número do Pedido CA</label>
                    <input type="text" id="orderNumber" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="Ex: #12345" className="bg-slate-100 border-slate-200 text-slate-800 text-sm rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 block w-full p-2.5 transition-colors"/>
                </div>
                <div>
                    <label htmlFor="saleValue" className="block mb-2 text-sm font-medium text-slate-600">Valor da Venda</label>
                    <input type="text" inputMode="decimal" id="saleValue" value={saleValue} onChange={(e) => setSaleValue(formatBRLCurrencyInput(e.target.value))} placeholder="Ex: 1.500,50" className="bg-slate-100 border-slate-200 text-slate-800 text-sm rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 block w-full p-2.5 transition-colors"/>
                </div>
                <div>
                    <label htmlFor="saleDate" className="block mb-2 text-sm font-medium text-slate-600">Data da Venda</label>
                    <input type="date" id="saleDate" value={saleDate} onChange={(e) => setSaleDate(e.target.value)} className="bg-slate-100 border-slate-200 text-slate-800 text-sm rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 block w-full p-2.5 transition-colors"/>
                </div>
                {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
                <button type="submit" className="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-3 text-center transition-colors">
                    Adicionar Venda
                </button>
            </form>
        </Card>
    );
};


interface SummaryProps {
  totalSales: number;
  totalOpenCommission: number;
}

const Summary: React.FC<SummaryProps> = ({ totalSales, totalOpenCommission }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      <Card className="text-center bg-green-50 border-green-200/80">
        <p className="text-sm text-slate-500 mb-2">Total em Vendas</p>
        <p className="text-3xl font-bold text-green-600">{formatCurrency(totalSales)}</p>
      </Card>
      <Card className="text-center bg-amber-50 border-amber-200/80">
        <p className="text-sm text-slate-500 mb-2">Comissão a Receber</p>
        <p className="text-3xl font-bold text-amber-600">{formatCurrency(totalOpenCommission)}</p>
      </Card>
    </div>
  );
};

interface TabsProps {
  activeTab: 'open' | 'paid';
  onTabChange: (tab: 'open' | 'paid') => void;
}

const Tabs: React.FC<TabsProps> = ({ activeTab, onTabChange }) => {
  const getTabClasses = (tabName: 'open' | 'paid') => {
    const isActive = activeTab === tabName;
    return `px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-200 focus:ring-blue-500 ${
      isActive ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-700'
    }`;
  };

  return (
    <div className="flex space-x-2 p-1 bg-slate-200/80 rounded-lg">
      <button onClick={() => onTabChange('open')} className={getTabClasses('open')}>
        Comissões em Aberto
      </button>
      <button onClick={() => onTabChange('paid')} className={getTabClasses('paid')}>
        Comissões Pagas
      </button>
    </div>
  );
};

// --- Custom Select Component ---
const ChevronUpDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
    </svg>
);

const CheckIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
        <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.052-.143z" clipRule="evenodd" />
    </svg>
);


interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  options: CustomSelectOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
}

const CustomSelect: React.FC<CustomSelectProps> = ({ options, value, onChange, ariaLabel }) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = React.useRef<HTMLDivElement>(null);
    const selectedOption = options.find(opt => opt.value === value);

    const handleOptionClick = (newValue: string) => {
        onChange(newValue);
        setIsOpen(false);
    };

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            setIsOpen(false);
        }
    };

    return (
        <div ref={wrapperRef} className="relative w-full" onKeyDown={handleKeyDown}>
            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={ariaLabel}
                onClick={() => setIsOpen(prev => !prev)}
                className="relative w-full cursor-pointer rounded-lg bg-slate-100 p-2.5 pl-3 pr-10 text-left text-sm text-slate-800 border border-slate-200 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
            >
                <span className="block truncate">{selectedOption?.label}</span>
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                    <ChevronUpDownIcon className={`h-5 w-5 text-slate-400 transition-transform duration-200 ease-in-out ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                </span>
            </button>
            {isOpen && (
                <ul
                    role="listbox"
                    aria-label={ariaLabel}
                    className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm dropdown-enter"
                >
                    {options.map((option) => (
                        <li
                            key={option.value}
                            id={`listbox-option-${option.value}`}
                            role="option"
                            aria-selected={option.value === value}
                            onClick={() => handleOptionClick(option.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleOptionClick(option.value); }}
                            tabIndex={0}
                            className="relative cursor-pointer select-none py-2 pl-10 pr-4 text-slate-900 hover:bg-slate-100 focus:bg-slate-100 focus:outline-none"
                        >
                            <span className={`block truncate ${option.value === value ? 'font-semibold' : 'font-normal'}`}>{option.label}</span>
                            {option.value === value && (
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-blue-600">
                                    <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};


interface SalesListControlsProps {
    filterText: string;
    onFilterChange: (text: string) => void;
    sortOption: string;
    onSortChange: (option: string) => void;
    activeTab: 'open' | 'paid';
    onTabChange: (tab: 'open' | 'paid') => void;
}

const SalesListControls: React.FC<SalesListControlsProps> = ({ filterText, onFilterChange, sortOption, onSortChange, activeTab, onTabChange }) => {
    const sortOptions: CustomSelectOption[] = [
        { value: 'date-desc', label: 'Mais Recentes' },
        { value: 'value-desc', label: 'Maior Valor' },
        { value: 'value-asc', label: 'Menor Valor' },
        { value: 'commission-desc', label: 'Maior Comissão' },
        { value: 'commission-asc', label: 'Menor Comissão' },
    ];

    return (
        <Card>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <Tabs activeTab={activeTab} onTabChange={onTabChange} />
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-grow md:flex-grow-0">
                    <div className="relative flex-grow">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="w-5 h-5 text-slate-400" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                        </div>
                        <input type="text" value={filterText} onChange={(e) => onFilterChange(e.target.value)} placeholder="Filtrar por Nº do Pedido..." aria-label="Filtrar por Número do Pedido" className="bg-slate-100 border-slate-200 text-slate-800 text-sm rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 block w-full pl-10 p-2.5 transition-colors"/>
                    </div>
                    <div className="w-full sm:w-48">
                         <CustomSelect
                            ariaLabel="Opção de ordenação"
                            options={sortOptions}
                            value={sortOption}
                            onChange={onSortChange}
                        />
                    </div>
                </div>
            </div>
        </Card>
    );
}

interface SalesListProps {
  sales: Sale[];
  onRequestDeleteSale: (id: string) => void;
  onOpenPaymentModal: (id: string) => void;
}

const SalesList: React.FC<SalesListProps> = ({ sales, onRequestDeleteSale, onOpenPaymentModal }) => {
    if (sales.length === 0) {
        return <Card className="text-center py-16"><p className="text-slate-500">Nenhuma venda corresponde aos seus critérios.</p></Card>;
    }
    
    return (
        <Card>
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Vendas Registradas ({sales.length})</h2>
            <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-600">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-100">
                        <tr>
                            <th scope="col" className="px-6 py-3 rounded-l-lg">Pedido Nº</th>
                            <th scope="col" className="px-6 py-3">Data</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                            <th scope="col" className="px-6 py-3">Valor da Venda</th>
                            <th scope="col" className="px-6 py-3">Comissão</th>
                            <th scope="col" className="px-6 py-3 text-center rounded-r-lg">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sales.map((sale) => {
                             const paidAmount = sale.payments.reduce((sum, p) => sum + p.amount, 0);
                             const remainingBalance = sale.commissionValue - paidAmount;
                             const isFullyPaid = remainingBalance < 0.001;
                             const isPartiallyPaid = paidAmount > 0 && !isFullyPaid;

                             let statusElement;
                             if (isFullyPaid) statusElement = <span className="px-2 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700">Paga</span>;
                             else if (isPartiallyPaid) statusElement = <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">Parcial</span>;
                             else statusElement = <span className="px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-700">Em Aberto</span>;

                            return (
                                <tr key={sale.id} className="border-b border-slate-200 hover:bg-slate-50/80 transition-colors">
                                    <th scope="row" className="px-6 py-4 font-medium text-slate-800 whitespace-nowrap">{sale.orderNumber}</th>
                                    <td className="px-6 py-4">{sale.dateAdded.toLocaleDateString('pt-BR')}</td>
                                    <td className="px-6 py-4">{statusElement}</td>
                                    <td className="px-6 py-4">{formatCurrency(sale.saleValue)}</td>
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-emerald-600">{formatCurrency(sale.commissionValue)}</div>
                                        {isPartiallyPaid && (
                                            <div className="text-xs mt-1">
                                                <p className="text-slate-500">Pago: <span className="font-medium">{formatCurrency(paidAmount)}</span></p>
                                                <p className="text-amber-600">Restante: <span className="font-medium">{formatCurrency(remainingBalance)}</span></p>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center space-x-2">
                                            {!isFullyPaid && (
                                                <button onClick={() => onOpenPaymentModal(sale.id)} aria-label={`Pagar ${sale.orderNumber}`} className="p-2 rounded-full text-green-600 hover:bg-green-100 transition-colors" title="Registrar Pagamento"><PayIcon className="h-5 w-5" /></button>
                                            )}
                                            <button onClick={() => onRequestDeleteSale(sale.id)} aria-label={`Excluir ${sale.orderNumber}`} className="p-2 rounded-full text-red-500 hover:bg-red-100 transition-colors" title="Excluir Venda"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg></button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
             <div className="md:hidden space-y-4">
                {sales.map((sale) => {
                    const paidAmount = sale.payments.reduce((sum, p) => sum + p.amount, 0);
                    const remainingBalance = sale.commissionValue - paidAmount;
                    const isFullyPaid = remainingBalance < 0.001;
                    const isPartiallyPaid = paidAmount > 0 && !isFullyPaid;
                    
                    let statusElement;
                     if (isFullyPaid) statusElement = <span className="px-2 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700">Paga</span>;
                     else if (isPartiallyPaid) statusElement = <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">Parcial</span>;
                     else statusElement = <span className="px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-700">Em Aberto</span>;
                    return (
                       <div key={sale.id} className="bg-slate-100/50 rounded-lg p-4 border border-slate-200/80">
                           <div className="flex justify-between items-start">
                               <div><p className="font-bold text-slate-800">{sale.orderNumber}</p><p className="text-xs text-slate-500">{sale.dateAdded.toLocaleDateString('pt-BR')}</p></div>
                               {statusElement}
                           </div>
                           <div className="mt-4 pt-4 border-t border-slate-200 space-y-2 text-sm">
                              <div className="flex justify-between"><span className="text-slate-500">Venda:</span><span className="font-medium text-slate-700">{formatCurrency(sale.saleValue)}</span></div>
                              <div className="flex justify-between"><span className="text-slate-500">Comissão:</span><span className="font-semibold text-emerald-600">{formatCurrency(sale.commissionValue)}</span></div>
                              {isPartiallyPaid && (
                                <>
                                  <div className="flex justify-between pl-4"><span className="text-slate-500">Pago:</span><span className="font-medium text-slate-700">{formatCurrency(paidAmount)}</span></div>
                                  <div className="flex justify-between pl-4"><span className="text-slate-500">Restante:</span><span className="font-semibold text-amber-600">{formatCurrency(remainingBalance)}</span></div>
                                </>
                              )}
                           </div>
                           <div className="mt-4 pt-4 border-t border-slate-200 flex justify-end space-x-3">
                               {!isFullyPaid && (<button onClick={() => onOpenPaymentModal(sale.id)} aria-label={`Pagar ${sale.orderNumber}`} className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-green-700 bg-green-100 rounded-md hover:bg-green-200 transition-colors"><PayIcon className="h-4 w-4" />Pagar</button>)}
                               <button onClick={() => onRequestDeleteSale(sale.id)} aria-label={`Excluir ${sale.orderNumber}`} className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>Excluir</button>
                           </div>
                       </div>
                    );
                })}
            </div>
        </Card>
    );
};

interface PaymentModalProps {
    sale: Sale | null | undefined; isOpen: boolean; onClose: () => void;
    onAddPayment: (saleId: string, amount: number, date: string) => void;
    onRequestDeletePayment: (saleId: string, paymentId: string) => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ sale, isOpen, onClose, onAddPayment, onRequestDeletePayment }) => {
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [error, setError] = useState('');
    const [payInFull, setPayInFull] = useState(false);

    const paidAmount = useMemo(() => sale?.payments.reduce((sum, p) => sum + p.amount, 0) || 0, [sale]);
    const remainingBalance = useMemo(() => (sale?.commissionValue || 0) - paidAmount, [sale, paidAmount]);
    const isFullyPaid = remainingBalance < 0.001;

    useEffect(() => { if (isOpen) { setAmount(''); setDate(new Date().toISOString().split('T')[0]); setError(''); setPayInFull(false); } }, [isOpen]);
    if (!isOpen || !sale) return null;
    
    const handlePayInFullChange = (isChecked: boolean) => {
        setPayInFull(isChecked);
        if (isChecked) {
            const formattedBalance = remainingBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            setAmount(formattedBalance); setError('');
        } else { setAmount(''); }
    };
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault(); 
        const parsedAmount = parseBRLCurrency(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) { setError('O valor do pagamento deve ser positivo.'); return; }
        if (parsedAmount > remainingBalance + 0.001) { setError('O pagamento não pode ser maior que o saldo.'); return; }
        onAddPayment(sale.id, parsedAmount, date);
        onClose();
    };
    
    const handleAmountChange = (value: string) => {
        setAmount(formatBRLCurrencyInput(value));
        if (payInFull) setPayInFull(false);
        if (error) setError('');
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" aria-modal="true" role="dialog">
            <Card className="w-full max-w-lg modal-scale-in">
                <div className="flex justify-between items-start mb-4"><h2 className="text-lg font-semibold text-slate-800">Detalhes da Comissão</h2><button onClick={onClose} aria-label="Fechar" className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button></div>
                <div className="space-y-2 text-sm text-slate-600 border-b border-slate-200 pb-4 mb-4">
                    <p><strong>Pedido Nº:</strong> {sale.orderNumber}</p>
                    <p><strong>Comissão Total:</strong> <span className="font-bold text-emerald-600">{formatCurrency(sale.commissionValue)}</span></p>
                    <p><strong>Total Pago:</strong> {formatCurrency(paidAmount)}</p>
                    <p><strong>Saldo Restante:</strong> <span className="font-bold text-amber-600">{formatCurrency(remainingBalance)}</span></p>
                </div>
                {sale.payments.length > 0 && (<div className="mb-6"><h3 className="text-md font-semibold text-slate-700 mb-3">Histórico de Pagamentos</h3><div className="max-h-48 overflow-y-auto bg-slate-100 p-3 rounded-lg border border-slate-200"><ul className="divide-y divide-slate-200/50">{sale.payments.map(p => (<li key={p.id} className="flex justify-between items-center py-3"><div className="flex items-center gap-3"><div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center"><PayIcon className="h-5 w-5 text-emerald-600" /></div><div><p className="font-semibold text-emerald-600">{formatCurrency(p.amount)}</p><p className="text-xs text-slate-500">{new Date(p.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}</p></div></div><button onClick={() => onRequestDeletePayment(sale.id, p.id)} className="text-slate-500 hover:text-red-500 p-2 rounded-full hover:bg-slate-200 transition-colors" title={`Excluir pagamento de ${formatCurrency(p.amount)}`}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg></button></li>))}</ul></div></div>)}
                {!isFullyPaid && (<form onSubmit={handleSubmit} className="space-y-4"><div className="flex justify-between items-center mb-2"><label htmlFor="paymentAmount" className="block text-sm font-medium text-slate-600">Registrar Pagamento</label><div className="flex items-center"><input type="checkbox" id="payInFull" checked={payInFull} onChange={(e) => handlePayInFullChange(e.target.checked)} className="h-4 w-4 rounded border-slate-400 bg-slate-100 text-blue-600 focus:ring-blue-500 cursor-pointer" /><label htmlFor="payInFull" className="ml-2 text-sm text-slate-500 cursor-pointer">Pagar Total</label></div></div><input type="text" inputMode="decimal" id="paymentAmount" value={amount} onChange={(e) => handleAmountChange(e.target.value) } disabled={payInFull} placeholder={remainingBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} className="bg-slate-100 border-slate-200 text-slate-800 text-sm rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 block w-full p-2.5 disabled:bg-slate-200 disabled:text-slate-500" autoFocus /><div><label htmlFor="paymentDate" className="block mb-2 text-sm font-medium text-slate-600">Data do Pagamento</label><input type="date" id="paymentDate" value={date} onChange={(e) => setDate(e.target.value)} className="bg-slate-100 border-slate-200 text-slate-800 text-sm rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 block w-full p-2.5"/></div>{error && <p className="text-sm text-red-500">{error}</p>}<div className="flex justify-end space-x-4 pt-4"><button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">Cancelar</button><button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">Registrar</button></div></form>)}
                {isFullyPaid && (<div className="flex justify-end pt-4"><button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">Fechar</button></div>)}
            </Card>
        </div>
    );
};

interface ConfirmationModalProps {
    isOpen: boolean; onClose: () => void; onConfirm: () => void; title: string; children: React.ReactNode;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, onClose, onConfirm, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" aria-modal="true" role="dialog">
            <Card className="w-full max-w-md modal-scale-in">
                <div className="flex items-start gap-4"><div className="flex-shrink-0 w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg></div><div><h2 className="text-lg font-semibold text-amber-600 mb-2">{title}</h2><div className="text-sm text-slate-600 mb-6">{children}</div></div></div>
                <div className="flex justify-end space-x-4"><button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">Cancelar</button><button type="button" onClick={onConfirm} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors">Confirmar</button></div>
            </Card>
        </div>
    );
};

// --- Main App Component ---

export default function App() {
  const [commissionPercentage, setCommissionPercentage] = useState<number>(3);
  const [sales, setSales] = useState<Sale[]>([]);
  const [filterText, setFilterText] = useState('');
  const [sortOption, setSortOption] = useState('date-desc');
  const [activeTab, setActiveTab] = useState<'open' | 'paid'>('open');
  const [paymentModalState, setPaymentModalState] = useState<{ isOpen: boolean; saleId: string | null }>({ isOpen: false, saleId: null });
  const [saleToDeleteId, setSaleToDeleteId] = useState<string | null>(null);
  const [paymentToDelete, setPaymentToDelete] = useState<{ saleId: string; paymentId: string } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Carregar vendas do Supabase ao iniciar
  useEffect(() => {
    const loadSales = async () => {
      setIsLoading(true);
      try {
        const salesData = await fetchSales();
        setSales(salesData);
      } catch (error) {
        console.error('Erro ao carregar vendas:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadSales();
  }, []);

  const handleAddSale = useCallback(async (orderNumber: string, saleValue: number, saleDate: string) => {
    try {
      const newSale = await addSale(orderNumber, saleValue, commissionPercentage, saleDate);
      if (newSale) {
        setSales(prev => [newSale, ...prev]);
      }
    } catch (error) {
      console.error('Erro ao adicionar venda:', error);
    }
  }, [commissionPercentage]);

  const handleDeleteSale = useCallback(async (id: string) => {
    try {
      const success = await deleteSale(id);
      if (success) {
        setSales(prev => prev.filter(s => s.id !== id));
      }
    } catch (error) {
      console.error('Erro ao excluir venda:', error);
    }
  }, []);
  
  const handleRequestDeleteSale = useCallback((id: string) => { setSaleToDeleteId(id); }, []);
  const confirmSaleDeletion = useCallback(() => { 
    if (saleToDeleteId) { 
      handleDeleteSale(saleToDeleteId); 
      setSaleToDeleteId(null); 
    } 
  }, [saleToDeleteId, handleDeleteSale]);

  const handleOpenPaymentModal = useCallback((saleId: string) => { setPaymentModalState({ isOpen: true, saleId }); }, []);
  const handleClosePaymentModal = useCallback(() => { setPaymentModalState({ isOpen: false, saleId: null }); }, []);

  const handleAddPayment = useCallback(async (saleId: string, amount: number, date: string) => {
    try {
      const newPayment = await addPayment(saleId, amount, date);
      if (newPayment) {
        setSales(prev => prev.map(s => 
          s.id === saleId 
            ? { ...s, payments: [...s.payments, newPayment] } 
            : s
        ));
      }
    } catch (error) {
      console.error('Erro ao adicionar pagamento:', error);
    }
  }, []);

  const handleDeletePayment = useCallback(async (saleId: string, paymentId: string) => {
    try {
      const success = await deletePayment(paymentId);
      if (success) {
        setSales(prev => prev.map(s => 
          s.id === saleId 
            ? { ...s, payments: s.payments.filter(p => p.id !== paymentId) } 
            : s
        ));
      }
    } catch (error) {
      console.error('Erro ao excluir pagamento:', error);
    }
  }, []);
  
  const handleRequestDeletePayment = useCallback((saleId: string, paymentId: string) => { 
    setPaymentToDelete({ saleId, paymentId }); 
  }, []);
  
  const confirmPaymentDeletion = useCallback(() => { 
    if (paymentToDelete) { 
      handleDeletePayment(paymentToDelete.saleId, paymentToDelete.paymentId); 
      setPaymentToDelete(null); 
    } 
  }, [paymentToDelete, handleDeletePayment]);

  const { totalSales, totalOpenCommission } = useMemo(() => {
    return sales.reduce((totals, sale) => {
        const paid = sale.payments.reduce((sum, p) => sum + p.amount, 0);
        totals.totalSales += sale.saleValue;
        const remaining = sale.commissionValue - paid;
        if (remaining > 0.001) { totals.totalOpenCommission += remaining; }
        return totals;
      }, { totalSales: 0, totalOpenCommission: 0 });
  }, [sales]);

  const filteredAndSortedSales = useMemo(() => {
    let processed = sales.filter(sale => {
       const paid = sale.payments.reduce((sum, p) => sum + p.amount, 0);
       const isPaid = paid >= sale.commissionValue - 0.001;
       const matchesTab = activeTab === 'open' ? !isPaid : isPaid;
       if (!matchesTab) return false;
       return sale.orderNumber.toLowerCase().includes(filterText.toLowerCase().trim());
    });
    processed.sort((a, b) => {
        switch (sortOption) {
            case 'date-desc': return b.dateAdded.getTime() - a.dateAdded.getTime();
            case 'value-desc': return b.saleValue - a.saleValue;
            case 'value-asc': return a.saleValue - b.saleValue;
            case 'commission-desc': return b.commissionValue - a.commissionValue;
            case 'commission-asc': return a.commissionValue - b.commissionValue;
            default: return b.dateAdded.getTime() - a.dateAdded.getTime();
        }
    });
    return processed;
  }, [sales, filterText, sortOption, activeTab]);

  const saleForModal = useMemo(() => sales.find(s => s.id === paymentModalState.saleId), [sales, paymentModalState.saleId]);
  
  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800">
            Calculadora de Comissão
          </h1>
          <p className="mt-2 text-slate-500">Gerencie suas vendas e comissões com facilidade.</p>
        </header>
        
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="lg:flex lg:gap-8">
              <aside className="lg:w-1/3 xl:w-1/4 lg:sticky lg:top-8 self-start space-y-6 mb-8 lg:mb-0">
                  <CommissionControls percentage={commissionPercentage} setPercentage={setCommissionPercentage} />
                  <AddSaleForm onAddSale={handleAddSale} />
              </aside>
              <main className="lg:w-2/3 xl:w-3/4 space-y-6">
                <Summary totalSales={totalSales} totalOpenCommission={totalOpenCommission} />
                {sales.length > 0 ? (
                   <>
                    <SalesListControls filterText={filterText} onFilterChange={setFilterText} sortOption={sortOption} onSortChange={setSortOption} activeTab={activeTab} onTabChange={setActiveTab} />
                    <SalesList sales={filteredAndSortedSales} onRequestDeleteSale={handleRequestDeleteSale} onOpenPaymentModal={handleOpenPaymentModal} />
                   </>
                ) : (
                   <Card className="text-center py-16">
                      <p className="text-slate-500">Nenhuma venda registrada ainda.</p>
                      <p className="text-slate-400 text-sm">Adicione uma venda para começar.</p>
                  </Card>
                )}
              </main>
          </div>
        )}

      </div>
      <PaymentModal isOpen={paymentModalState.isOpen} sale={saleForModal} onClose={handleClosePaymentModal} onAddPayment={handleAddPayment} onRequestDeletePayment={handleRequestDeletePayment} />
      <ConfirmationModal isOpen={!!saleToDeleteId} onClose={() => setSaleToDeleteId(null)} onConfirm={confirmSaleDeletion} title="Confirmar Exclusão">
        <p>Você tem certeza que deseja excluir esta venda? Esta ação não pode ser desfeita.</p>
      </ConfirmationModal>
      <ConfirmationModal isOpen={!!paymentToDelete} onClose={() => setPaymentToDelete(null)} onConfirm={confirmPaymentDeletion} title="Confirmar Exclusão">
        <p>Você tem certeza que deseja excluir este pagamento?</p>
      </ConfirmationModal>
    </div>
  );
}