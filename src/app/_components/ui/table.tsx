import * as React from "react";
import { cn } from "~/lib/utils";

interface TableProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxHeight?: string;
}

function Table({ className, children, maxHeight, ...props }: TableProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-white/10",
        className
      )}
      {...props}
    >
      <div 
        className="overflow-auto"
        style={maxHeight ? { maxHeight } : undefined}
      >
        <table className="w-full text-left text-sm">{children}</table>
      </div>
    </div>
  );
}

interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children: React.ReactNode;
}

function TableHeader({ className, children, ...props }: TableHeaderProps) {
  return (
    <thead
      className={cn(
        "sticky top-0 bg-[#0f0f0f] text-xs uppercase tracking-wider text-gray-400",
        className
      )}
      {...props}
    >
      {children}
    </thead>
  );
}

interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children: React.ReactNode;
}

function TableBody({ className, children, ...props }: TableBodyProps) {
  return (
    <tbody
      className={cn("divide-y divide-white/5 text-gray-300", className)}
      {...props}
    >
      {children}
    </tbody>
  );
}

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children: React.ReactNode;
}

function TableRow({ className, children, ...props }: TableRowProps) {
  return (
    <tr
      className={cn(
        "bg-white/[0.02] transition-colors hover:bg-white/[0.05]",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
}

interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode;
}

function TableHead({ className, children, ...props }: TableHeadProps) {
  return (
    <th
      className={cn("px-4 py-3 font-medium", className)}
      {...props}
    >
      {children}
    </th>
  );
}

interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode;
}

function TableCell({ className, children, ...props }: TableCellProps) {
  return (
    <td className={cn("px-4 py-2.5", className)} {...props}>
      {children}
    </td>
  );
}

interface TableEmptyProps extends React.HTMLAttributes<HTMLTableRowElement> {
  colSpan: number;
  children: React.ReactNode;
}

function TableEmpty({ colSpan, className, children, ...props }: TableEmptyProps) {
  return (
    <tr className="bg-white/[0.02]" {...props}>
      <td
        colSpan={colSpan}
        className={cn("px-4 py-8 text-center text-gray-500", className)}
      >
        {children}
      </td>
    </tr>
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmpty,
};

