import { supabase } from '../lib/supabase';
import { Sale, Payment } from '../../types';

export async function fetchSales(): Promise<Sale[]> {
  const { data: salesData, error: salesError } = await supabase
    .from('sales')
    .select('*')
    .order('date_added', { ascending: false });

  if (salesError) {
    console.error('Erro ao buscar vendas:', salesError);
    return [];
  }

  // Buscar todos os pagamentos
  const { data: paymentsData, error: paymentsError } = await supabase
    .from('payments')
    .select('*');

  if (paymentsError) {
    console.error('Erro ao buscar pagamentos:', paymentsError);
    return [];
  }

  // Mapear os dados do banco para o formato da aplicação
  return salesData.map(sale => {
    // Encontrar pagamentos relacionados a esta venda
    const salePayments = paymentsData
      .filter(payment => payment.sale_id === sale.id)
      .map(payment => ({
        id: payment.id,
        amount: payment.amount,
        date: new Date(payment.payment_date)
      }));

    return {
      id: sale.id,
      orderNumber: sale.order_number,
      saleValue: sale.sale_value,
      commissionPercentage: sale.commission_percentage,
      commissionValue: sale.commission_value,
      dateAdded: new Date(sale.date_added),
      payments: salePayments
    };
  });
}

export async function addSale(orderNumber: string, saleValue: number, commissionPercentage: number, saleDate: string): Promise<Sale | null> {
  const commissionValue = saleValue * (commissionPercentage / 100);
  
  const { data, error } = await supabase
    .from('sales')
    .insert([
      {
        order_number: orderNumber,
        sale_value: saleValue,
        commission_percentage: commissionPercentage,
        commission_value: commissionValue,
        date_added: saleDate
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('Erro ao adicionar venda:', error);
    return null;
  }

  return {
    id: data.id,
    orderNumber: data.order_number,
    saleValue: data.sale_value,
    commissionPercentage: data.commission_percentage,
    commissionValue: data.commission_value,
    dateAdded: new Date(data.date_added),
    payments: []
  };
}

export async function deleteSale(id: string): Promise<boolean> {
  // Os pagamentos serão excluídos automaticamente devido à restrição ON DELETE CASCADE
  const { error } = await supabase
    .from('sales')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Erro ao excluir venda:', error);
    return false;
  }

  return true;
}

export async function addPayment(saleId: string, amount: number, date: string): Promise<Payment | null> {
  const { data, error } = await supabase
    .from('payments')
    .insert([
      {
        sale_id: saleId,
        amount: amount,
        payment_date: date
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('Erro ao adicionar pagamento:', error);
    return null;
  }

  return {
    id: data.id,
    amount: data.amount,
    date: new Date(data.payment_date)
  };
}

export async function deletePayment(paymentId: string): Promise<boolean> {
  const { error } = await supabase
    .from('payments')
    .delete()
    .eq('id', paymentId);

  if (error) {
    console.error('Erro ao excluir pagamento:', error);
    return false;
  }

  return true;
}