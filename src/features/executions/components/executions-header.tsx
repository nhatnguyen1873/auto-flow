export function ExecutionsHeader() {
  return (
    <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
      <div className='flex flex-col gap-2'>
        <h1 className='text-foreground text-lg font-bold tracking-tight'>
          Executions
        </h1>
        <p className='text-muted-foreground text-sm'>
          Monitor, inspect, and audit your workflow executions and runs.
        </p>
      </div>
    </div>
  );
}
