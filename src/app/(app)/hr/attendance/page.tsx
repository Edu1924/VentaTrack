
'use client';
import * as React from 'react';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { add, format, isSameMonth, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { es } from 'date-fns/locale';
import { useDashboard } from '@/app/(app)/layout';
import { unparse } from 'papaparse';
import type { UserRole, User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, getDocs, where, Timestamp } from 'firebase/firestore';

interface AttendanceRecord {
    id: string;
    userId: string;
    userName: string; // Denormalized for easy display
    timestamp: string;
}

export default function HrAttendancePage() {
  const router = useRouter();
  const { user } = useDashboard();
  const firestore = useFirestore();

  const [currentMonth, setCurrentMonth] = React.useState(new Date());
  const [selectedDay, setSelectedDay] = React.useState<Date | null>(null);

  const [teamAttendance, setTeamAttendance] = React.useState<{ [key: string]: { date: Date; name: string }[] }>({});
  
  React.useEffect(() => {
    if (!user) return;
    const allowedRoles: UserRole[] = ['HR', 'Supervisor', 'Coordinator', 'Administrator'];
    if (!allowedRoles.includes(user.role)) {
      router.push('/dashboard');
    }
  }, [user, router]);


  React.useEffect(() => {
    if (!user || !firestore) return;

    const fetchAndGroupAttendance = async () => {
        let visibleUserIds: string[] = [];

        // Determine which users are visible to the current user
        if (user.role === 'HR' || user.role === 'Administrator') {
            const allUsersSnapshot = await getDocs(collection(firestore, 'users'));
            visibleUserIds = allUsersSnapshot.docs.map(doc => doc.id);
        } else {
            const usersCollectionRef = collection(firestore, 'users');
            let memberQueries: any[] = [];
            if (user.role === 'Supervisor') {
                memberQueries.push(query(usersCollectionRef, where('supervisorId', '==', user.id)));
            } else if (user.role === 'Coordinator') {
                const managedSupervisorIds = user.team || [];
                if (managedSupervisorIds.length > 0) {
                   memberQueries.push(query(usersCollectionRef, where('supervisorId', 'in', managedSupervisorIds)));
                }
            }
            if(memberQueries.length > 0) {
                 const memberSnapshots = await Promise.all(memberQueries.map(q => getDocs(q)));
                 memberSnapshots.forEach(snapshot => {
                    snapshot.forEach(doc => visibleUserIds.push(doc.id));
                });
            }
            visibleUserIds.push(user.id);
        }

        if (visibleUserIds.length === 0) {
            setTeamAttendance({});
            return;
        }
        
        // Fetch attendance records for the visible users for the current month
        const start = startOfMonth(currentMonth);
        const end = endOfMonth(currentMonth);

        const attendanceCollectionRef = collection(firestore, 'attendanceRecords');
        const q = query(
            attendanceCollectionRef, 
            where('userId', 'in', visibleUserIds),
            where('timestamp', '>=', start.toISOString()),
            where('timestamp', '<=', end.toISOString())
        );

        const attendanceSnapshot = await getDocs(q);
        const records = attendanceSnapshot.docs.map(doc => doc.data() as AttendanceRecord);
        
        const groupedByDate: { [key: string]: { date: Date, name: string }[] } = {};
        records.forEach(record => {
            const dateKey = format(new Date(record.timestamp), 'yyyy-MM-dd');
            if (!groupedByDate[dateKey]) {
                groupedByDate[dateKey] = [];
            }
            groupedByDate[dateKey].push({ date: new Date(record.timestamp), name: record.userName || 'Desconocido' });
        });
        setTeamAttendance(groupedByDate);
    };
    
    fetchAndGroupAttendance();

  }, [user, firestore, currentMonth]);

  const handleNextMonth = () => {
    setCurrentMonth(add(currentMonth, { months: 1 }));
  };

  const handlePreviousMonth = () => {
    setCurrentMonth(add(currentMonth, { months: -1 }));
  };

  const handleDownloadCsv = () => {
    const recordsForMonth = Object.entries(teamAttendance)
        .filter(([date]) => isSameMonth(new Date(date), currentMonth))
        .flatMap(([date, records]) => 
            records.map(record => ({
                fecha: format(new Date(record.date), 'dd/MM/yyyy'),
                hora: format(new Date(record.date), 'HH:mm:ss'),
                nombre: record.name,
            }))
        );

    if (recordsForMonth.length === 0) {
        alert('No hay datos de asistencia para descargar en el mes seleccionado.');
        return;
    }

    const csv = unparse(recordsForMonth, { header: true });
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const fileName = `Reporte_Asistencia_${format(currentMonth, 'MMMM_yyyy', { locale: es })}.csv`;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const CustomDay = ({ date }: { date: Date }) => {
    const dateString = format(date, 'yyyy-MM-dd');
    const records = teamAttendance[dateString] || [];
    const isToday = format(new Date(), 'yyyy-MM-dd') === dateString;
    const isCurrentMonth = isSameMonth(date, currentMonth);

    const dayNumber = format(date, 'd');

    if (!isCurrentMonth) {
        return <div className="text-muted-foreground/30">{dayNumber}</div>;
    }

    if (records.length > 0) {
      return (
        <Popover>
          <PopoverTrigger asChild>
            <div className="relative w-full h-full cursor-pointer">
              <div className={`flex items-center justify-center w-full h-full rounded-full ${isToday ? 'bg-primary text-primary-foreground' : ''}`}>{dayNumber}</div>
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex items-center justify-center gap-1">
                {records.slice(0, 3).map((r, i) => (
                  <div key={i} className="w-1.5 h-1.5 bg-accent rounded-full"></div>
                ))}
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
             <div className="p-4">
                <h4 className="font-semibold text-center mb-2">{format(date, 'EEEE, d \'de\' MMMM', { locale: es })}</h4>
                <ul className="space-y-2">
                    {records.map((record, index) => (
                        <li key={index} className="flex items-center gap-2 text-sm">
                            <Avatar className="h-6 w-6">
                                <AvatarFallback>{record.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span>{record.name}</span>
                            <span className="ml-auto font-mono text-muted-foreground">{format(new Date(record.date), 'HH:mm')}</span>
                        </li>
                    ))}
                </ul>
            </div>
          </PopoverContent>
        </Popover>
      );
    }

    return <div className={`flex items-center justify-center w-full h-full rounded-full ${isToday ? 'bg-secondary' : ''}`}>{dayNumber}</div>;
  };

  if (!user) {
    return null;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Asistencia del Equipo" />
      <div className="flex-1 space-y-6 p-4 md:p-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className='mb-4 sm:mb-0'>
                    <CardTitle className="font-headline">Calendario de Asistencia</CardTitle>
                    <CardDescription>Visualiza los registros de asistencia del equipo. Haz clic en un día para ver los detalles.</CardDescription>
                </div>
                {(user.role === 'HR' || user.role === 'Administrator') && (
                    <Button onClick={handleDownloadCsv}>
                        <Download />
                        Descargar Reporte (CSV)
                    </Button>
                )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <Button variant="outline" size="icon" onClick={handlePreviousMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h2 className="font-headline text-xl capitalize">
                {format(currentMonth, 'MMMM yyyy', { locale: es })}
              </h2>
              <Button variant="outline" size="icon" onClick={handleNextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <Calendar
              month={currentMonth}
              onMonthChange={setCurrentMonth}
              mode="single"
              selected={selectedDay || undefined}
              onSelect={(day) => setSelectedDay(day || null)}
              className="p-0"
              locale={es}
              components={{
                Day: ({ date }) => <CustomDay date={date} />,
              }}
              classNames={{
                day: 'h-16 w-full text-center text-sm p-1 relative',
                head_cell: 'w-full text-muted-foreground rounded-md font-normal text-sm',
              }}
            />
             <div className="mt-6 flex items-center justify-end gap-4 text-sm">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-primary" />
                    <span>Hoy</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-secondary" />
                    <span>Sin registros</span>
                </div>
                 <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full relative">
                        <div className="w-full h-full rounded-full bg-card border-2 border-muted-foreground"></div>
                        <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 flex items-center justify-center gap-0.5">
                            <div className="w-1 h-1 bg-accent rounded-full"></div>
                            <div className="w-1 h-1 bg-accent rounded-full"></div>
                        </div>
                    </div>
                    <span>Con registros</span>
                </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    