
'use client';

import * as React from 'react';
import { Check, ChevronsUpDown, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';

interface ComboboxProps {
    options: { value: string; label: string }[];
    selectedValues: string[];
    onSelectedValuesChange: (values: string[]) => void;
    placeholder?: string;
    noResultsText?: string;
}

export function Combobox({ 
    options, 
    selectedValues, 
    onSelectedValuesChange, 
    placeholder = "Select an option", 
    noResultsText = "No results found" 
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  
  const handleSelect = (value: string) => {
    const newSelectedValues = selectedValues.includes(value)
      ? selectedValues.filter((v) => v !== value)
      : [...selectedValues, value];
    onSelectedValuesChange(newSelectedValues);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between h-auto"
        >
          <div className="flex flex-wrap items-center gap-1">
            {selectedValues.length > 0 ? (
                <Badge variant="secondary">{selectedValues.length} seleccionado(s)</Badge>
            ) : (
              placeholder
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput placeholder={placeholder} />
          <CommandList>
            <CommandEmpty>{noResultsText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label} // Search by label
                  onSelect={() => handleSelect(option.value)}
                  className="flex items-center gap-2"
                >
                  <Checkbox
                    id={`checkbox-${option.value}`}
                    checked={selectedValues.includes(option.value)}
                    className="h-4 w-4"
                    aria-labelledby={`label-${option.value}`}
                  />
                  <label id={`label-${option.value}`} className="flex-1">{option.label}</label>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
