import React, { useState, useEffect } from 'react';

function App() {
  // Estados principales
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [consultDate, setConsultDate] = useState(new Date());
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [editingMode, setEditingMode] = useState('new'); // 'new', 'edit'
  
  // Formatear fecha para input type="date"
  const formatDateForInput = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Función para obtener la fecha de consulta
  const getConsultDate = () => {
    return consultDate;
  };

  // Función para cargar datos del localStorage
  const loadFromLocalStorage = (key, defaultValue) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error cargando ${key} del localStorage:`, error);
      return defaultValue;
    }
  };

  // Función para guardar datos en localStorage
  const saveToLocalStorage = (key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Error guardando ${key} en localStorage:`, error);
    }
  };

  // Datos iniciales con persistencia
  const [transactions, setTransactions] = useState(() => 
    loadFromLocalStorage('financiero-transactions', [
      { 
        id: 1, 
        description: "Salario mensual", 
        amount: 3500, 
        type: "ingreso", 
        date: new Date().toISOString().split('T')[0], 
        recurring: false 
      },
      { 
        id: 2, 
        description: "Netflix", 
        amount: 12, 
        type: "gasto", 
        date: new Date().toISOString().split('T')[0], 
        recurring: false
      },
      { 
        id: 3, 
        description: "Supermercado", 
        amount: 85, 
        type: "gasto", 
        date: formatDateForInput(new Date(new Date().setDate(new Date().getDate() - 1))),
        recurring: false
      },
    ])
  );

  const [recurringCharges, setRecurringCharges] = useState(() => 
    loadFromLocalStorage('financiero-recurring-charges', [
      { 
        id: 1, 
        description: "Alquiler", 
        amount: 1200, 
        type: "gasto", 
        frequency: "mensual", 
        dayOfMonth: 5,
        startDate: formatDateForInput(new Date()),
        endDate: formatDateForInput(new Date(new Date().getFullYear() + 1, new Date().getMonth(), 5))
      },
      { 
        id: 2, 
        description: "Gimnasio", 
        amount: 45, 
        type: "gasto", 
        frequency: "mensual", 
        dayOfMonth: 1,
        startDate: formatDateForInput(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)),
        endDate: formatDateForInput(new Date(new Date().getFullYear(), new Date().getMonth() + 3, 1))
      },
      { 
        id: 3, 
        description: "Salario", 
        amount: 3500, 
        type: "ingreso", 
        frequency: "mensual", 
        dayOfMonth: 25,
        startDate: formatDateForInput(new Date()),
        endDate: ""
      },
    ])
  );

  const [newTransaction, setNewTransaction] = useState({
    description: '',
    amount: '',
    type: 'gasto',
    recurring: false,
    frequency: 'mensual',
    dayOfMonth: new Date().getDate(),
    date: formatDateForInput(new Date())
  });

  const [newRecurringCharge, setNewRecurringCharge] = useState({
    description: '',
    amount: '',
    type: 'gasto',
    frequency: 'mensual',
    dayOfMonth: new Date().getDate(),
    startDate: formatDateForInput(new Date()),
    endDate: ''
  });

  const [filter, setFilter] = useState('todos');
  const [totalBalance, setTotalBalance] = useState(0);
  const [editingRecurring, setEditingRecurring] = useState(null);
  const [viewMode, setViewMode] = useState('todos'); // 'todos', 'activos', 'inactivos'
  const [lastSaved, setLastSaved] = useState(null);

  // Guardar automáticamente cuando cambien las transacciones o cargos recurrentes
  useEffect(() => {
    saveToLocalStorage('financiero-transactions', transactions);
    saveToLocalStorage('financiero-recurring-charges', recurringCharges);
    setLastSaved(new Date());
  }, [transactions, recurringCharges]);

  // Navegación del calendario
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
    setConsultDate(today);
  };

  // Obtener días del mes
  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    
    const days = [];
    
    // Días del mes anterior para completar la primera semana
    const firstDayOfWeek = firstDay.getDay();
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false,
        isToday: false
      });
    }
    
    // Días del mes actual
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      days.push({
        date,
        isCurrentMonth: true,
        isToday: date.getDate() === today.getDate() && 
                 date.getMonth() === today.getMonth() && 
                 date.getFullYear() === today.getFullYear()
      });
    }
    
    // Días del próximo mes para completar la última semana
    const totalCells = 42; // 6 semanas * 7 días
    const nextMonthDays = totalCells - days.length;
    for (let i = 1; i <= nextMonthDays; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
        isToday: false
      });
    }
    
    return days;
  };

  // Verificar si un cargo recurrente está activo para una fecha específica
  const isRecurringChargeActive = (charge, date) => {
    const currentDate = new Date(date);
    const startDate = new Date(charge.startDate);
    const endDate = charge.endDate ? new Date(charge.endDate) : null;
    
    // Verificar si la fecha está después del inicio
    if (currentDate < startDate) return false;
    
    // Verificar si la fecha está antes del fin (si existe)
    if (endDate && currentDate > endDate) return false;
    
    // Para frecuencia mensual, verificar si coincide el día del mes
    if (charge.frequency === 'mensual') {
      return currentDate.getDate() === charge.dayOfMonth;
    }
    
    // Para frecuencia semanal (simplificado: cada 7 días desde startDate)
    if (charge.frequency === 'semanal') {
      const diffTime = Math.abs(currentDate - startDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays % 7 === 0;
    }
    
    // Para frecuencia quincenal (cada 15 días)
    if (charge.frequency === 'quincenal') {
      const diffTime = Math.abs(currentDate - startDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays % 15 === 0;
    }
    
    // Para frecuencia anual (mismo día y mes cada año)
    if (charge.frequency === 'anual') {
      return currentDate.getDate() === startDate.getDate() && 
             currentDate.getMonth() === startDate.getMonth();
    }
    
    // Para frecuencia diaria
    if (charge.frequency === 'diario') {
      return true;
    }
    
    return false;
  };

  // Generar transacciones a partir de cargos recurrentes para una fecha específica
  const getGeneratedTransactionsForDate = (date) => {
    const generatedTransactions = [];
    const dateString = date.toISOString().split('T')[0];
    
    recurringCharges.forEach(charge => {
      if (isRecurringChargeActive(charge, date)) {
        generatedTransactions.push({
          id: `recurring-${charge.id}-${dateString}`,
          description: charge.description,
          amount: charge.amount,
          type: charge.type,
          date: dateString,
          recurring: true,
          recurringId: charge.id
        });
      }
    });
    
    return generatedTransactions;
  };

  // Obtener todas las transacciones para una fecha (normales + generadas)
  const getAllTransactionsForDate = (date) => {
    const dateString = date.toISOString().split('T')[0];
    const normalTransactions = transactions.filter(t => t.date === dateString);
    const generatedTransactions = getGeneratedTransactionsForDate(date);
    return [...normalTransactions, ...generatedTransactions];
  };

  // Calcular resumen de un día (solo si la fecha es <= consulta)
  const getDaySummary = (date) => {
    const currentConsultDate = getConsultDate();
    
    // Si la fecha es futura a la consulta, no mostrar resumen
    if (date > currentConsultDate) {
      return { ingresos: 0, gastos: 0, total: 0 };
    }
    
    const dayTransactions = getAllTransactionsForDate(date);
    const ingresos = dayTransactions
      .filter(t => t.type === 'ingreso')
      .reduce((sum, t) => sum + t.amount, 0);
    const gastos = dayTransactions
      .filter(t => t.type === 'gasto')
      .reduce((sum, t) => sum + t.amount, 0);
    return { ingresos, gastos, total: ingresos - gastos };
  };

  // Calcular balance total (solo hasta la fecha de consulta)
  useEffect(() => {
    const currentConsultDate = getConsultDate();
    
    let totalIngresos = 0;
    let totalGastos = 0;
    
    // Sumar transacciones normales hasta la fecha de consulta
    transactions.forEach(t => {
      const transDate = new Date(t.date);
      if (transDate <= currentConsultDate) {
        if (t.type === 'ingreso') {
          totalIngresos += t.amount;
        } else {
          totalGastos += t.amount;
        }
      }
    });
    
    // Sumar transacciones generadas de cargos recurrentes hasta la fecha de consulta
    // Para esto, necesitamos considerar desde la fecha más antigua de los cargos recurrentes
    const earliestDate = new Date();
    
    // Encontrar la fecha más antigua entre los cargos recurrentes
    if (recurringCharges.length > 0) {
      const startDates = recurringCharges.map(charge => new Date(charge.startDate));
      earliestDate.setTime(Math.min(...startDates.map(date => date.getTime())));
    }
    
    // Recorrer días desde la fecha más antigua hasta la fecha de consulta
    const currentDate = new Date(earliestDate);
    while (currentDate <= currentConsultDate) {
      const generatedTransactions = getGeneratedTransactionsForDate(currentDate);
      generatedTransactions.forEach(t => {
        if (t.type === 'ingreso') {
          totalIngresos += t.amount;
        } else {
          totalGastos += t.amount;
        }
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    setTotalBalance(totalIngresos - totalGastos);
  }, [transactions, recurringCharges, consultDate]);

  // Preparar para editar una transacción
  const handleEditTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setEditingMode('edit');
    setSelectedDate(new Date(transaction.date));
    setNewTransaction({
      description: transaction.description,
      amount: transaction.amount,
      type: transaction.type,
      recurring: transaction.recurring || false,
      frequency: 'mensual',
      dayOfMonth: new Date().getDate(),
      date: transaction.date
    });
  };

  // Eliminar una transacción
  const handleDeleteTransaction = (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta transacción?')) {
      const updatedTransactions = transactions.filter(t => t.id !== id);
      setTransactions(updatedTransactions);
    }
  };

  // Guardar transacción (nueva o editada)
  const handleSaveTransaction = () => {
    if (!newTransaction.description || !newTransaction.amount) {
      alert('Por favor completa la descripción y el monto');
      return;
    }

    if (editingMode === 'edit' && editingTransaction) {
      // Actualizar transacción existente
      const updatedTransactions = transactions.map(t =>
        t.id === editingTransaction.id
          ? {
              ...t,
              description: newTransaction.description,
              amount: parseFloat(newTransaction.amount),
              type: newTransaction.type,
              date: newTransaction.date,
              recurring: newTransaction.recurring
            }
          : t
      );
      setTransactions(updatedTransactions);
      setEditingTransaction(null);
      setEditingMode('new');
    } else {
      // Agregar nueva transacción
      const newTransactionObj = {
        id: Date.now(), // Usar timestamp para ID único
        description: newTransaction.description,
        amount: parseFloat(newTransaction.amount),
        type: newTransaction.type,
        date: newTransaction.date,
        recurring: newTransaction.recurring,
        ...(newTransaction.recurring && {
          frequency: newTransaction.frequency,
          dayOfMonth: parseInt(newTransaction.dayOfMonth)
        })
      };

      setTransactions([...transactions, newTransactionObj]);
      
      // Si es recurrente, agregar a la lista de cargos recurrentes
      if (newTransaction.recurring) {
        const newRecurringObj = {
          id: Date.now() + 1, // ID diferente
          description: newTransaction.description,
          amount: parseFloat(newTransaction.amount),
          type: newTransaction.type,
          frequency: newTransaction.frequency,
          dayOfMonth: parseInt(newTransaction.dayOfMonth),
          startDate: newTransaction.date,
          endDate: ''
        };
        setRecurringCharges([...recurringCharges, newRecurringObj]);
      }
    }

    // Limpiar formulario
    setNewTransaction({
      description: '',
      amount: '',
      type: 'gasto',
      recurring: false,
      frequency: 'mensual',
      dayOfMonth: new Date().getDate(),
      date: formatDateForInput(new Date())
    });
  };

  // Cancelar edición
  const handleCancelEdit = () => {
    setEditingTransaction(null);
    setEditingMode('new');
    setNewTransaction({
      description: '',
      amount: '',
      type: 'gasto',
      recurring: false,
      frequency: 'mensual',
      dayOfMonth: new Date().getDate(),
      date: formatDateForInput(new Date())
    });
  };

  // Agregar nuevo cargo recurrente
  const handleAddRecurringCharge = () => {
    if (!newRecurringCharge.description || !newRecurringCharge.amount || !newRecurringCharge.startDate) return;

    // Validar que endDate sea posterior a startDate si está presente
    if (newRecurringCharge.endDate && newRecurringCharge.endDate < newRecurringCharge.startDate) {
      alert('La fecha de fin debe ser posterior a la fecha de inicio');
      return;
    }

    const newCharge = {
      id: Date.now(), // ID único basado en timestamp
      ...newRecurringCharge,
      amount: parseFloat(newRecurringCharge.amount),
      dayOfMonth: parseInt(newRecurringCharge.dayOfMonth)
    };

    setRecurringCharges([...recurringCharges, newCharge]);
    setNewRecurringCharge({
      description: '',
      amount: '',
      type: 'gasto',
      frequency: 'mensual',
      dayOfMonth: new Date().getDate(),
      startDate: formatDateForInput(new Date()),
      endDate: ''
    });
  };

  // Editar cargo recurrente
  const handleEditRecurringCharge = (charge) => {
    setEditingRecurring(charge);
    setNewRecurringCharge({
      description: charge.description,
      amount: charge.amount,
      type: charge.type,
      frequency: charge.frequency,
      dayOfMonth: charge.dayOfMonth,
      startDate: charge.startDate,
      endDate: charge.endDate || ''
    });
  };

  // Actualizar cargo recurrente
  const handleUpdateRecurringCharge = () => {
    if (!editingRecurring) return;

    // Validar que endDate sea posterior a startDate si está presente
    if (newRecurringCharge.endDate && newRecurringCharge.endDate < newRecurringCharge.startDate) {
      alert('La fecha de fin debe ser posterior a la fecha de inicio');
      return;
    }

    const updatedCharges = recurringCharges.map(charge =>
      charge.id === editingRecurring.id
        ? {
            ...charge,
            description: newRecurringCharge.description,
            amount: parseFloat(newRecurringCharge.amount),
            type: newRecurringCharge.type,
            frequency: newRecurringCharge.frequency,
            dayOfMonth: parseInt(newRecurringCharge.dayOfMonth),
            startDate: newRecurringCharge.startDate,
            endDate: newRecurringCharge.endDate || ''
          }
        : charge
    );

    setRecurringCharges(updatedCharges);
    setEditingRecurring(null);
    setNewRecurringCharge({
      description: '',
      amount: '',
      type: 'gasto',
      frequency: 'mensual',
      dayOfMonth: new Date().getDate(),
      startDate: formatDateForInput(new Date()),
      endDate: ''
    });
  };

  // Eliminar cargo recurrente
  const handleDeleteRecurringCharge = (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este cargo recurrente?')) {
      const updatedCharges = recurringCharges.filter(charge => charge.id !== id);
      setRecurringCharges(updatedCharges);
    }
  };

  // Limpiar todos los datos (función de utilidad)
  const handleClearAllData = () => {
    if (window.confirm('¿Estás seguro de que quieres eliminar TODOS los datos? Esta acción no se puede deshacer.')) {
      localStorage.removeItem('financiero-transactions');
      localStorage.removeItem('financiero-recurring-charges');
      
      // Reiniciar con datos iniciales
      const initialTransactions = [
        { 
          id: 1, 
          description: "Salario mensual", 
          amount: 3500, 
          type: "ingreso", 
          date: new Date().toISOString().split('T')[0], 
          recurring: false 
        },
        { 
          id: 2, 
          description: "Netflix", 
          amount: 12, 
          type: "gasto", 
          date: new Date().toISOString().split('T')[0], 
          recurring: false
        },
      ];
      
      const initialRecurringCharges = [
        { 
          id: 1, 
          description: "Alquiler", 
          amount: 1200, 
          type: "gasto", 
          frequency: "mensual", 
          dayOfMonth: 5,
          startDate: formatDateForInput(new Date()),
          endDate: formatDateForInput(new Date(new Date().getFullYear() + 1, new Date().getMonth(), 5))
        },
      ];
      
      setTransactions(initialTransactions);
      setRecurringCharges(initialRecurringCharges);
      setLastSaved(new Date());
    }
  };

  // Exportar datos
  const handleExportData = () => {
    const data = {
      transactions,
      recurringCharges,
      exportedAt: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `financiero-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Importar datos
  const handleImportData = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (e) => {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const importedData = JSON.parse(event.target.result);
          
          if (!importedData.transactions || !importedData.recurringCharges) {
            alert('El archivo no tiene el formato correcto');
            return;
          }
          
          if (window.confirm('¿Estás seguro de que quieres importar estos datos? Se sobrescribirán los datos actuales.')) {
            setTransactions(importedData.transactions);
            setRecurringCharges(importedData.recurringCharges);
            alert('Datos importados exitosamente');
          }
        } catch (error) {
          alert('Error al leer el archivo. Asegúrate de que sea un archivo JSON válido.');
        }
      };
      
      reader.readAsText(file);
    };
    
    input.click();
  };

  // Verificar si un cargo recurrente está activo en la fecha de consulta
  const isChargeActive = (charge) => {
    const currentConsultDate = getConsultDate();
    const startDate = new Date(charge.startDate);
    const endDate = charge.endDate ? new Date(charge.endDate) : null;
    
    if (currentConsultDate < startDate) return false;
    if (endDate && currentConsultDate > endDate) return false;
    return true;
  };

  // Filtrar cargos recurrentes según el modo de vista
  const getFilteredRecurringCharges = () => {
    switch(viewMode) {
      case 'activos':
        return recurringCharges.filter(isChargeActive);
      case 'inactivos':
        return recurringCharges.filter(charge => !isChargeActive(charge));
      default:
        return recurringCharges;
    }
  };

  // Obtener transacciones recientes para el resumen (solo hasta fecha de consulta)
  const getRecentTransactions = (type, limit = 5) => {
    const currentConsultDate = getConsultDate();
    
    let allTransactions = [];
    
    // Agregar transacciones normales hasta la fecha de consulta
    const normalTransactions = transactions.filter(t => {
      const transDate = new Date(t.date);
      return transDate <= currentConsultDate && t.type === type;
    });
    
    allTransactions = [...normalTransactions];
    
    // Agregar transacciones generadas de cargos recurrentes hasta la fecha de consulta
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const currentDate = new Date(startOfMonth);
    
    while (currentDate <= currentConsultDate) {
      const generatedTransactions = getGeneratedTransactionsForDate(currentDate)
        .filter(t => t.type === type);
      allTransactions = [...allTransactions, ...generatedTransactions];
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return allTransactions
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limit);
  };

  // Calcular totales para el resumen (solo hasta la fecha de consulta)
  const calculateTotals = () => {
    const currentConsultDate = getConsultDate();
    const startOfMonth = new Date(currentConsultDate.getFullYear(), currentConsultDate.getMonth(), 1);
    
    let totalIngresos = 0;
    let totalGastos = 0;
    
    // Filtrar transacciones normales hasta la fecha de consulta
    const filteredTransactions = transactions.filter(t => {
      const transDate = new Date(t.date);
      return transDate <= currentConsultDate;
    });
    
    // Sumar transacciones normales
    filteredTransactions.forEach(t => {
      if (t.type === 'ingreso') {
        totalIngresos += t.amount;
      } else {
        totalGastos += t.amount;
      }
    });
    
    // Sumar transacciones generadas de cargos recurrentes hasta la fecha de consulta
    const currentDate = new Date(startOfMonth);
    while (currentDate <= currentConsultDate) {
      // Solo considerar días del mes actual o anteriores
      if (currentDate.getMonth() === currentConsultDate.getMonth() && 
          currentDate.getFullYear() === currentConsultDate.getFullYear()) {
        const generatedTransactions = getGeneratedTransactionsForDate(currentDate);
        generatedTransactions.forEach(t => {
          if (t.type === 'ingreso') {
            totalIngresos += t.amount;
          } else {
            totalGastos += t.amount;
          }
        });
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return { 
      totalIngresos, 
      totalGastos, 
      resultadoMensual: totalIngresos - totalGastos,
      consultDate: currentConsultDate 
    };
  };

  const { totalIngresos, totalGastos, resultadoMensual } = calculateTotals();

  // Nombres de meses y días
  const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const dayNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 to-gray-900 text-white p-4 md:p-8">
      {/* Header */}
      <header className="mb-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
                Control Financiero Personal
              </span>
            </h1>
            <p className="text-gray-400">Administra tus ingresos y gastos con calendario interactivo</p>
          </div>
          <div className="flex flex-col items-end space-y-2">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-gray-400 text-sm">Fecha de consulta:</label>
                <input
                  type="date"
                  value={formatDateForInput(consultDate)}
                  onChange={(e) => setConsultDate(new Date(e.target.value))}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={goToToday}
                  className="px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition duration-300"
                  title="Ir a hoy"
                >
                  Hoy
                </button>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleExportData}
                  className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-medium transition duration-300"
                  title="Exportar datos"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Exportar
                </button>
                <button
                  onClick={handleImportData}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition duration-300"
                  title="Importar datos"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                  Importar
                </button>
                <button
                  onClick={handleClearAllData}
                  className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium transition duration-300"
                  title="Limpiar todos los datos"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Limpiar
                </button>
              </div>
            </div>
            {lastSaved && (
              <div className="text-xs text-gray-500">
                Último guardado: {lastSaved.toLocaleTimeString('es-ES')}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Columna izquierda - Calendario */}
        <div className="lg:col-span-2">
          {/* Calendario Interactivo */}
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-gray-700 mb-8">
            {/* Controles del calendario */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-4">
                <button
                  onClick={goToToday}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition duration-300"
                >
                  Hoy
                </button>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={goToPreviousMonth}
                    className="p-2 hover:bg-gray-700 rounded-lg transition duration-300"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <h2 className="text-2xl font-bold">
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </h2>
                  <button
                    onClick={goToNextMonth}
                    className="p-2 hover:bg-gray-700 rounded-lg transition duration-300"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                  <span className="text-sm text-gray-300">Ingresos</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                  <span className="text-sm text-gray-300">Gastos</span>
                </div>
                <div className="ml-4 text-sm text-gray-400">
                  Consulta: {consultDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                </div>
              </div>
            </div>

            {/* Días de la semana */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {dayNames.map(day => (
                <div key={day} className="text-center text-gray-400 font-medium py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Días del calendario */}
            <div className="grid grid-cols-7 gap-1">
              {getDaysInMonth().map((day, index) => {
                const daySummary = getDaySummary(day.date);
                const isSelected = selectedDate.toDateString() === day.date.toDateString();
                const hasTransactions = getAllTransactionsForDate(day.date).length > 0;
                const isFuture = day.date > getConsultDate();
                
                return (
                  <div
                    key={index}
                    onClick={() => {
                      setSelectedDate(day.date);
                      setNewTransaction({
                        ...newTransaction,
                        date: formatDateForInput(day.date)
                      });
                    }}
                    className={`
                      min-h-24 p-2 border rounded-lg transition duration-300 cursor-pointer
                      ${day.isCurrentMonth ? 'border-gray-700' : 'border-gray-800 opacity-40'}
                      ${isSelected ? 'ring-2 ring-blue-500 bg-gray-800' : 'hover:bg-gray-800'}
                      ${day.isToday ? 'bg-blue-900/20' : ''}
                      ${isFuture ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                  >
                    <div className="flex justify-between items-start">
                      <span className={`
                        font-medium
                        ${day.isCurrentMonth ? 'text-white' : 'text-gray-500'}
                        ${isSelected ? 'text-blue-400' : ''}
                        ${isFuture ? 'text-gray-500' : ''}
                      `}>
                        {day.date.getDate()}
                      </span>
                      
                      {/* Indicadores de transacciones */}
                      {!isFuture && (
                        <div className="flex space-x-1">
                          {daySummary.ingresos > 0 && (
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          )}
                          {daySummary.gastos > 0 && (
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Resumen del día */}
                    {!isFuture && hasTransactions && (
                      <div className="mt-2 text-xs">
                        {daySummary.ingresos > 0 && (
                          <div className="text-green-400">+${daySummary.ingresos}</div>
                        )}
                        {daySummary.gastos > 0 && (
                          <div className="text-red-400">-${daySummary.gastos}</div>
                        )}
                      </div>
                    )}
                    
                    {/* Número de transacciones */}
                    {!isFuture && hasTransactions && (
                      <div className="mt-1 text-xs text-gray-400">
                        {getAllTransactionsForDate(day.date).length} transacciones
                      </div>
                    )}
                    
                    {/* Indicador de fecha futura */}
                    {isFuture && (
                      <div className="mt-2 text-xs text-gray-500 text-center">
                        Futuro
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Formulario para transacción */}
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-gray-700">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">
                {editingMode === 'edit' ? 'Editar Transacción' : 'Nueva Transacción'}
              </h3>
              {editingMode === 'edit' && (
                <span className="bg-blue-900/30 text-blue-400 px-3 py-1 rounded-full text-sm font-medium">
                  Editando
                </span>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Descripción</label>
                <input
                  type="text"
                  value={newTransaction.description}
                  onChange={(e) => setNewTransaction({...newTransaction, description: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ej: Pago de salario"
                />
              </div>
              
              <div>
                <label className="block text-gray-400 text-sm mb-2">Monto</label>
                <input
                  type="number"
                  value={newTransaction.amount}
                  onChange={(e) => setNewTransaction({...newTransaction, amount: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Fecha</label>
                <input
                  type="date"
                  value={newTransaction.date}
                  onChange={(e) => setNewTransaction({...newTransaction, date: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-gray-400 text-sm mb-2">Tipo</label>
                <select
                  value={newTransaction.type}
                  onChange={(e) => setNewTransaction({...newTransaction, type: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="gasto">Gasto</option>
                  <option value="ingreso">Ingreso</option>
                </select>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-gray-400 text-sm mb-2">¿Es recurrente?</label>
              <div className="flex items-center mt-2">
                <input
                  type="checkbox"
                  checked={newTransaction.recurring}
                  onChange={(e) => setNewTransaction({...newTransaction, recurring: e.target.checked})}
                  className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                />
                <span className="ml-2 text-gray-300">Cargo recurrente</span>
              </div>
            </div>

            {newTransaction.recurring && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Frecuencia</label>
                  <select
                    value={newTransaction.frequency}
                    onChange={(e) => setNewTransaction({...newTransaction, frequency: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="diario">Diario</option>
                    <option value="semanal">Semanal</option>
                    <option value="quincenal">Quincenal</option>
                    <option value="mensual">Mensual</option>
                    <option value="anual">Anual</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Día del mes</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={newTransaction.dayOfMonth}
                    onChange={(e) => setNewTransaction({...newTransaction, dayOfMonth: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            <div className="flex space-x-4">
              <button
                onClick={handleSaveTransaction}
                className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-semibold py-3 px-4 rounded-lg transition duration-300"
              >
                {editingMode === 'edit' ? 'Actualizar Transacción' : 'Agregar Transacción'}
              </button>
              
              {editingMode === 'edit' && (
                <button
                  onClick={handleCancelEdit}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-4 rounded-lg transition duration-300"
                >
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Columna derecha - Balance, transacciones y cargos recurrentes */}
        <div className="space-y-8">
          {/* Balance Card */}
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-gray-700">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Balance Actual</h2>
              <div className="text-gray-400 text-sm flex items-center">
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  className="h-5 w-5 mr-2 text-white"
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" 
                  />
                </svg>
                Hasta: {getConsultDate().toLocaleDateString('es-ES', { 
                  day: 'numeric', 
                  month: 'short' 
                })}
              </div>
            </div>
            
            <div className="text-center py-8">
              <div className="text-5xl md:text-6xl font-bold mb-4">
                ${totalBalance.toFixed(2)}
              </div>
              <div className={`text-lg ${totalBalance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {totalBalance >= 0 ? 'Balance positivo' : 'Balance negativo'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
                <div className="text-gray-400 text-sm">Ingresos</div>
                <div className="text-2xl font-bold text-green-400">${totalIngresos.toFixed(2)}</div>
              </div>
              <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
                <div className="text-gray-400 text-sm">Gastos</div>
                <div className="text-2xl font-bold text-red-400">${totalGastos.toFixed(2)}</div>
              </div>
            </div>
          </div>

          {/* Lista de Transacciones Recientes */}
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-gray-700">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Transacciones Recientes</h3>
              <div className="flex space-x-2">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="todos">Todos</option>
                  <option value="ingreso">Ingresos</option>
                  <option value="gasto">Gastos</option>
                </select>
                <span className="bg-blue-900/30 text-blue-400 px-3 py-1 rounded-full text-sm font-medium">
                  {filter === 'todos' 
                    ? transactions.filter(t => new Date(t.date) <= getConsultDate()).length 
                    : transactions.filter(t => t.type === filter && new Date(t.date) <= getConsultDate()).length}
                </span>
              </div>
            </div>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {transactions
                .filter(t => {
                  const transDate = new Date(t.date);
                  const consultDate = getConsultDate();
                  if (filter === 'todos') {
                    return transDate <= consultDate;
                  } else {
                    return t.type === filter && transDate <= consultDate;
                  }
                })
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((transaction) => (
                  <div
                    key={transaction.id}
                    className="bg-gray-800/50 p-4 rounded-xl border border-gray-700"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-semibold">{transaction.description}</h4>
                        <div className="flex items-center mt-1 space-x-3">
                          <span className={`text-sm px-2 py-1 rounded-full ${
                            transaction.type === 'ingreso' 
                              ? 'bg-green-900/30 text-green-400' 
                              : 'bg-red-900/30 text-red-400'
                          }`}>
                            ${transaction.amount}
                          </span>
                          <span className="text-xs text-gray-400">
                            {new Date(transaction.date).toLocaleDateString('es-ES', { 
                              day: 'numeric', 
                              month: 'short' 
                            })}
                          </span>
                          {transaction.recurring && (
                            <span className="text-xs text-blue-400">Recurrente</span>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditTransaction(transaction)}
                          className="p-1 hover:bg-gray-700 rounded transition duration-300"
                          title="Editar"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteTransaction(transaction.id)}
                          className="p-1 hover:bg-gray-700 rounded transition duration-300"
                          title="Eliminar"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div className="text-xs text-gray-400 mt-2">
                      {transaction.type === 'ingreso' ? 'Ingreso' : 'Gasto'} • 
                      ID: {transaction.id}
                    </div>
                  </div>
                ))}
              
              {transactions.filter(t => {
                const transDate = new Date(t.date);
                const consultDate = getConsultDate();
                if (filter === 'todos') {
                  return transDate <= consultDate;
                } else {
                  return t.type === filter && transDate <= consultDate;
                }
              }).length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No hay transacciones {filter === 'todos' ? '' : filter === 'ingreso' ? 'de ingresos' : 'de gastos'} hasta la fecha de consulta
                </div>
              )}
            </div>
          </div>

          {/* Cargos Recurrentes */}
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-gray-700">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Cargos Recurrentes</h3>
              <div className="flex space-x-2">
                <select
                  value={viewMode}
                  onChange={(e) => setViewMode(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="todos">Todos</option>
                  <option value="activos">Activos</option>
                  <option value="inactivos">Inactivos</option>
                </select>
                <span className="bg-blue-900/30 text-blue-400 px-3 py-1 rounded-full text-sm font-medium">
                  {getFilteredRecurringCharges().length}
                </span>
              </div>
            </div>

            {/* Formulario para cargos recurrentes */}
            <div className="mb-6 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
              <h4 className="font-semibold mb-4">
                {editingRecurring ? 'Editar Cargo Recurrente' : 'Nuevo Cargo Recurrente'}
              </h4>
              
              <div className="space-y-3">
                <input
                  type="text"
                  value={newRecurringCharge.description}
                  onChange={(e) => setNewRecurringCharge({...newRecurringCharge, description: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Descripción"
                />
                
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    value={newRecurringCharge.amount}
                    onChange={(e) => setNewRecurringCharge({...newRecurringCharge, amount: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Monto"
                  />
                  
                  <select
                    value={newRecurringCharge.type}
                    onChange={(e) => setNewRecurringCharge({...newRecurringCharge, type: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="gasto">Gasto</option>
                    <option value="ingreso">Ingreso</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={newRecurringCharge.frequency}
                    onChange={(e) => setNewRecurringCharge({...newRecurringCharge, frequency: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="diario">Diario</option>
                    <option value="semanal">Semanal</option>
                    <option value="quincenal">Quincenal</option>
                    <option value="mensual">Mensual</option>
                    <option value="anual">Anual</option>
                  </select>
                  
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={newRecurringCharge.dayOfMonth}
                    onChange={(e) => setNewRecurringCharge({...newRecurringCharge, dayOfMonth: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Día"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-400 text-xs mb-1">Fecha de inicio</label>
                    <input
                      type="date"
                      value={newRecurringCharge.startDate}
                      onChange={(e) => setNewRecurringCharge({...newRecurringCharge, startDate: e.target.value})}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-400 text-xs mb-1">Fecha de fin (opcional)</label>
                    <input
                      type="date"
                      value={newRecurringCharge.endDate}
                      onChange={(e) => setNewRecurringCharge({...newRecurringCharge, endDate: e.target.value})}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  {editingRecurring ? (
                    <>
                      <button
                        onClick={handleUpdateRecurringCharge}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition duration-300"
                      >
                        Actualizar
                      </button>
                      <button
                        onClick={() => {
                          setEditingRecurring(null);
                          setNewRecurringCharge({
                            description: '',
                            amount: '',
                            type: 'gasto',
                            frequency: 'mensual',
                            dayOfMonth: new Date().getDate(),
                            startDate: formatDateForInput(new Date()),
                            endDate: ''
                          });
                        }}
                        className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-lg transition duration-300"
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={handleAddRecurringCharge}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-300"
                    >
                      Agregar
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Lista de cargos recurrentes */}
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {getFilteredRecurringCharges().map((charge) => {
                const isActive = isChargeActive(charge);
                const startDate = new Date(charge.startDate);
                const endDate = charge.endDate ? new Date(charge.endDate) : null;
                
                return (
                  <div
                    key={charge.id}
                    className={`bg-gray-800/50 p-4 rounded-xl border ${isActive ? 'border-green-700/50' : 'border-gray-700'}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="flex items-center">
                          <h4 className="font-semibold">{charge.description}</h4>
                          {isActive ? (
                            <span className="ml-2 text-xs bg-green-900/30 text-green-400 px-2 py-1 rounded-full">
                              Activo
                            </span>
                          ) : (
                            <span className="ml-2 text-xs bg-gray-700 text-gray-400 px-2 py-1 rounded-full">
                              Inactivo
                            </span>
                          )}
                        </div>
                        <div className="flex items-center mt-1 space-x-3">
                          <span className={`text-sm px-2 py-1 rounded-full ${
                            charge.type === 'ingreso' 
                              ? 'bg-green-900/30 text-green-400' 
                              : 'bg-red-900/30 text-red-400'
                          }`}>
                            ${charge.amount}
                          </span>
                          <span className="text-xs text-gray-400">
                            Día {charge.dayOfMonth} • {charge.frequency}
                          </span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditRecurringCharge(charge)}
                          className="p-1 hover:bg-gray-700 rounded transition duration-300"
                          title="Editar"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteRecurringCharge(charge.id)}
                          className="p-1 hover:bg-gray-700 rounded transition duration-300"
                          title="Eliminar"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    
                    {/* Información de fechas */}
                    <div className="text-xs text-gray-400 mt-2 space-y-1">
                      <div className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>Inicio: {startDate.toLocaleDateString('es-ES')}</span>
                      </div>
                      {endDate ? (
                        <div className="flex items-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Fin: {endDate.toLocaleDateString('es-ES')}</span>
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Sin fecha de fin</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              
              {getFilteredRecurringCharges().length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  {viewMode === 'todos' 
                    ? 'No hay cargos recurrentes configurados' 
                    : viewMode === 'activos' 
                    ? 'No hay cargos recurrentes activos' 
                    : 'No hay cargos recurrentes inactivos'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RESUMEN FINANCIERO MENSUAL */}
      <div className="mt-12 p-6 bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-xl border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-6 w-6 mr-2 text-white"
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" 
            />
          </svg>
          Resumen Financiero Mensual
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Ingresos */}
          <div className="bg-gray-800/50 p-5 rounded-xl border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-green-400">Ingresos Recientes</h3>
              <span className="bg-green-900/30 text-green-400 px-3 py-1 rounded-full text-sm font-medium">
                Total: ${totalIngresos.toFixed(2)}
              </span>
            </div>
            <ul className="space-y-3">
              {getRecentTransactions('ingreso').map((transaccion) => (
                <li key={transaccion.id} className="flex justify-between items-center py-2 border-b border-gray-700/50">
                  <div>
                    <span className="text-gray-300">{transaccion.description}</span>
                    <div className="text-xs text-gray-500">
                      {new Date(transaccion.date).toLocaleDateString('es-ES')}
                      {transaccion.recurring && <span className="ml-2 text-blue-400">(Recurrente)</span>}
                    </div>
                  </div>
                  <span className="font-medium text-green-400">+${transaccion.amount.toFixed(2)}</span>
                </li>
              ))}
              {getRecentTransactions('ingreso').length === 0 && (
                <li className="text-center py-4 text-gray-500">No hay ingresos registrados hasta la fecha de consulta</li>
              )}
            </ul>
          </div>
          
          {/* Gastos */}
          <div className="bg-gray-800/50 p-5 rounded-xl border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-red-400">Gastos Recientes</h3>
              <span className="bg-red-900/30 text-red-400 px-3 py-1 rounded-full text-sm font-medium">
                Total: ${totalGastos.toFixed(2)}
              </span>
            </div>
            <ul className="space-y-3">
              {getRecentTransactions('gasto').map((transaccion) => (
                <li key={transaccion.id} className="flex justify-between items-center py-2 border-b border-gray-700/50">
                  <div>
                    <span className="text-gray-300">{transaccion.description}</span>
                    <div className="text-xs text-gray-500">
                      {new Date(transaccion.date).toLocaleDateString('es-ES')}
                      {transaccion.recurring && <span className="ml-2 text-blue-400">(Recurrente)</span>}
                    </div>
                  </div>
                  <span className="font-medium text-red-400">-${transaccion.amount.toFixed(2)}</span>
                </li>
              ))}
              {getRecentTransactions('gasto').length === 0 && (
                <li className="text-center py-4 text-gray-500">No hay gastos registrados hasta la fecha de consulta</li>
              )}
            </ul>
          </div>
        </div>
        
        {/* Resultado Mensual */}
        <div className="mt-8 pt-6 border-t border-gray-700">
          <div className="flex flex-col md:flex-row md:items-center justify-between bg-gray-800/70 p-5 rounded-xl">
            <div>
              <h3 className="text-xl font-bold text-white">Resultado Mensual</h3>
              <p className="text-gray-400 text-sm mt-1">Balance hasta {consultDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}</p>
            </div>
            <div className="mt-4 md:mt-0">
              <div className={`text-3xl font-bold ${resultadoMensual >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                ${resultadoMensual.toFixed(2)}
              </div>
              <div className={`text-sm mt-1 ${resultadoMensual >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {resultadoMensual >= 0 ? 'Saldo positivo' : 'Saldo negativo'}
              </div>
            </div>
            <div className="mt-4 md:mt-0">
              <div className={`inline-flex items-center px-4 py-2 ${
                resultadoMensual >= 0 
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600' 
                  : 'bg-gradient-to-r from-red-600 to-rose-600'
                } text-white font-medium rounded-lg`}
              >
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  className="h-5 w-5 mr-2 text-white"
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  {resultadoMensual >= 0 ? (
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
                    />
                  ) : (
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
                    />
                  )}
                </svg>
                {resultadoMensual >= 0 ? 'Balance Saludable' : 'Atención Requerida'}
              </div>
            </div>
          </div>
        </div>
        
        {/* Nota al pie */}
        <div className="mt-6 text-center text-gray-500 text-sm">
          <div className="flex items-center justify-center">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-4 w-4 mr-2 text-white"
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" 
              />
            </svg>
            <p>Resumen calculado hasta el {consultDate.toLocaleDateString('es-ES', { 
              day: 'numeric', 
              month: 'long', 
              year: 'numeric' 
            })} • Datos guardados automáticamente</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-12 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p>© 2024 Control Financiero Personal. Los datos se guardan automáticamente en tu navegador.</p>
          <div className="mt-2 md:mt-0">
            <span className="text-green-400">●</span> Balance real • 
            <span className="text-blue-400 ml-2">●</span> Fecha de consulta: {consultDate.toLocaleDateString('es-ES')} • 
            <span className="text-yellow-400 ml-2">●</span> {transactions.filter(t => new Date(t.date) <= consultDate).length} transacciones consideradas
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;