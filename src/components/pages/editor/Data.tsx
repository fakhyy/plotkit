import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChartAreaIcon,
  ChartColumnIncreasingIcon,
  ChartPieIcon,
  ChartSplineIcon,
  DatabaseIcon,
  DonutIcon,
  Maximize2Icon,
  MoreHorizontalIcon,
  PlusIcon,
  Trash2Icon,
  UploadIcon,
  XIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toastManager } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { ConfirmDialog } from "@/components/widgets/confirm-dialog";
import { paste } from "@/lib/data";
import {
  type Config,
  type Kind,
  kinds,
  paint,
  radial,
  sample,
  schema,
} from "@/lib/model";
import { cn } from "@/lib/utils";

export type PanelProps = {
  c: Config;
  patch: (v: Partial<Config>) => void;
  className?: string;
};

const icons = [
  ChartColumnIncreasingIcon,
  ChartSplineIcon,
  ChartAreaIcon,
  ChartPieIcon,
  DonutIcon,
];
const PAGE = 50;

/** Chart type picker and the spreadsheet-like data table. */
export function Data({ c, patch, className }: PanelProps) {
  const { data } = c;
  const file = useRef<HTMLInputElement>(null);
  const [asking, ask] = useState(false);
  const [wide, setWide] = useState(false);
  const [problem, report] = useState("");
  const [page, go] = useState(0);
  const start = Math.min(page, Math.floor((data.length - 2) / PAGE)) * PAGE;

  // Toasts sit behind an open dialog, so the data editor shows errors itself.
  function fail(title: string, description: string) {
    if (wide) report(`${title}: ${description}`);
    else toastManager.add({ type: "error", title, description });
  }

  function load(raw: string, cell?: [number, number]) {
    try {
      patch({ data: cell ? paste(raw, data, ...cell) : paste(raw) });
      if (!cell) go(0);
      report("");
    } catch (e) {
      fail("Could not import data", (e as Error).message);
    }
  }

  /** Moves a series column to `to`, or removes it when `to` is 0. */
  function change(column: number, to: number) {
    const swap = (row: string[]) => {
      const copy = [...row];
      const [v] = copy.splice(column, 1);
      if (to) copy.splice(to, 0, v);
      return copy;
    };
    patch({
      data: data.map(swap),
      colors: radial(c.type)
        ? c.colors
        : swap([
            "",
            ...Array.from(
              { length: Math.max(c.colors.length, data[0].length - 1) },
              (_, i) => paint(c, i),
            ),
          ]).slice(1),
    });
  }

  function cell(i: number, j: number, large: boolean) {
    const series = !i && j > 0;
    const swatch = radial(c.type) ? (i > 0 && !j ? i : 0) : series ? j : 0;
    return (
      <div className="flex h-9 items-center gap-1 px-2 focus-within:ring-2 focus-within:ring-ring focus-within:ring-inset">
        {swatch > 0 && (
          <i
            className="size-2 shrink-0 rounded-full"
            style={{ background: paint(c, swatch - 1) }}
          />
        )}
        <input
          className={cn(
            "h-full w-full min-w-0 bg-transparent outline-none",
            large ? "text-sm" : "text-xs",
            !i && "font-medium",
            i > 0 && j > 0 && "text-right font-mono",
          )}
          aria-label={`Row ${i + 1} column ${j + 1}`}
          data-cell={`${i}-${j}`}
          value={data[i][j]}
          maxLength={100}
          onChange={(e) => {
            report("");
            patch({
              data: data.map((row, r) =>
                r !== i
                  ? row
                  : row.map((a, b) => (b === j ? e.target.value : a)),
              ),
            });
          }}
          onKeyDown={(e) => {
            const by =
              e.key === "ArrowUp"
                ? -1
                : e.key === "ArrowDown" || e.key === "Enter"
                  ? 1
                  : 0;
            if (!by || e.nativeEvent.isComposing) return;
            e.preventDefault();
            // The header stays visible, so row 0 leads to the first row shown.
            const next = i + by <= start ? (by > 0 ? start + 1 : 0) : i + by;
            const input = e.currentTarget
              .closest("table")
              ?.querySelector<HTMLInputElement>(`[data-cell="${next}-${j}"]`);
            input?.focus();
            input?.select();
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (/[\n\t,]/.test(text)) {
              e.preventDefault();
              load(text, [i, j]);
            }
          }}
        />
        {series && (
          <Menu>
            <MenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="-me-2"
                  aria-label={`Manage ${data[0][j]}`}
                />
              }
            >
              <MoreHorizontalIcon />
            </MenuTrigger>
            <MenuPopup align="end" className="w-44">
              <MenuItem disabled={j === 1} onClick={() => change(j, j - 1)}>
                <ArrowLeftIcon /> Move left
              </MenuItem>
              <MenuItem
                disabled={j === data[0].length - 1}
                onClick={() => change(j, j + 1)}
              >
                <ArrowRightIcon /> Move right
              </MenuItem>
              <MenuSeparator />
              <MenuItem
                variant="destructive"
                disabled={data[0].length < 3}
                onClick={() => change(j, 0)}
              >
                <Trash2Icon /> Remove column
              </MenuItem>
            </MenuPopup>
          </Menu>
        )}
      </div>
    );
  }

  const pager = data.length > PAGE + 1 && (
    <div className="flex items-center justify-between text-muted-foreground text-xs tabular-nums">
      <Button
        variant="outline"
        size="sm"
        disabled={!start}
        onClick={() => go(start / PAGE - 1)}
      >
        Previous
      </Button>
      {start + 1}–{Math.min(start + PAGE, data.length - 1)}
      <Button
        variant="outline"
        size="sm"
        disabled={start + PAGE + 1 >= data.length}
        onClick={() => go(start / PAGE + 1)}
      >
        Next
      </Button>
    </div>
  );

  function addRow() {
    go(Math.floor((data.length - 1) / PAGE));
    patch({
      data: [...data, data[0].map((_, i) => (i ? "0" : `Row ${data.length}`))],
    });
  }

  function addColumn() {
    patch({
      data: data.map((r, i) => [...r, i ? "0" : `Series ${r.length}`]),
    });
  }

  function grid(large: boolean) {
    return (
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead
              className={cn(
                "h-9 w-9 min-w-9 border-e p-0 text-center text-muted-foreground text-xs",
                large && "sticky start-0 top-0 z-20 w-12 min-w-12 bg-muted",
              )}
            >
              #
            </TableHead>
            {data[0].map((_, j) => (
              <TableHead
                // biome-ignore lint/suspicious/noArrayIndexKey: columns are positional
                key={j}
                className={cn(
                  "h-9 border-e p-0 last:border-e-0",
                  large
                    ? cn(
                        "sticky top-0 z-10 min-w-40 bg-muted",
                        !j && "sm:start-[47px] sm:z-20",
                      )
                    : j
                      ? "min-w-24"
                      : "min-w-20",
                )}
              >
                {cell(0, j, large)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.slice(start + 1, start + PAGE + 1).map((row, n) => {
            const i = start + n + 1;
            return (
              <TableRow key={i}>
                <TableCell
                  className={cn(
                    "group/number relative w-9 min-w-9 border-e bg-muted/50 p-0 text-center text-muted-foreground text-xs",
                    large && "sticky start-0 z-10 bg-muted",
                  )}
                >
                  {i}
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Remove row ${i}`}
                    className="absolute inset-0 m-auto bg-muted opacity-0 focus-visible:opacity-100 disabled:hidden group-hover/number:opacity-100 pointer-coarse:opacity-100"
                    disabled={data.length <= 2}
                    onClick={() =>
                      patch({ data: data.filter((_, r) => r !== i) })
                    }
                  >
                    <XIcon />
                  </Button>
                </TableCell>
                {row.map((_, j) => (
                  <TableCell
                    // biome-ignore lint/suspicious/noArrayIndexKey: columns are positional
                    key={j}
                    className={cn(
                      "border-e p-0 last:border-e-0",
                      large &&
                        !j &&
                        "bg-popover sm:sticky sm:start-[47px] sm:z-10",
                    )}
                  >
                    {cell(i, j, large)}
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    );
  }

  const checked = schema.safeParse(c);
  const invalid = checked.success ? "" : checked.error.issues[0].message;

  return (
    <aside className={cn("min-h-0 overflow-y-auto", className)}>
      <section className="flex flex-col gap-3 border-b p-4">
        <h2 className="font-medium">Chart type</h2>
        <ToggleGroup
          aria-label="Chart type"
          variant="outline"
          className="grid w-full grid-cols-5"
          value={[c.type]}
          onValueChange={([type]) => type && patch({ type: type as Kind })}
        >
          {kinds.map((k, i) => {
            const Icon = icons[i];
            return (
              <Tooltip key={k}>
                <TooltipTrigger
                  render={
                    <ToggleGroupItem
                      value={k}
                      size="sm"
                      // Icon-only, so the label names the button for screen readers.
                      aria-label={`${k} chart`}
                      className="h-auto min-w-0 flex-col gap-1.5 px-0 py-2.5 text-muted-foreground text-xs data-pressed:text-foreground"
                    />
                  }
                >
                  <Icon className="size-5" aria-hidden="true" />
                </TooltipTrigger>
                <TooltipPopup>{k}</TooltipPopup>
              </Tooltip>
            );
          })}
        </ToggleGroup>
      </section>
      <section className="flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Data</h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => file.current?.click()}
          >
            <UploadIcon />
            Import CSV
          </Button>
          <input
            hidden
            type="file"
            accept=".csv,.tsv,text/csv"
            ref={file}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              if (f.size > 400000)
                fail("File too large", "The maximum size is 400 KB.");
              else load(await f.text());
            }}
          />
        </div>
        <Button
          variant="outline"
          // size=""
          onClick={() => {
            report("");
            setWide(true);
          }}
        >
          Open data editor
        </Button>
        <div className="overflow-hidden rounded-lg border">
          {grid(false)}
          <Button
            variant="ghost"
            size="sm"
            className="w-full rounded-none border-t border-t-border text-muted-foreground"
            disabled={data.length >= 1001}
            onClick={addRow}
          >
            <PlusIcon />
            Add row
          </Button>
        </div>
        {pager}
        <Button
          variant="outline"
          disabled={data[0].length >= 11}
          onClick={addColumn}
        >
          <PlusIcon />
          Add column
        </Button>
        <Button
          variant="ghost"
          className="text-muted-foreground"
          onClick={() => ask(true)}
        >
          <DatabaseIcon />
          Load sample data
        </Button>
      </section>

      <Dialog open={wide} onOpenChange={setWide}>
        <DialogPopup className="h-[92dvh] sm:max-w-[min(1400px,calc(100%-3rem))]">
          <DialogHeader>
            <DialogTitle>Data editor</DialogTitle>
            <DialogDescription>
              The first column holds the labels, every other column is a series.
              Paste cells straight from a spreadsheet.
            </DialogDescription>
          </DialogHeader>
          <div className="flex min-h-0 flex-1 flex-col gap-4 px-6 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={data.length >= 1001}
                onClick={addRow}
              >
                <PlusIcon />
                Add row
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={data[0].length >= 11}
                onClick={addColumn}
              >
                <PlusIcon />
                Add column
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => file.current?.click()}
              >
                <UploadIcon />
                Import CSV
              </Button>
              <span className="ms-auto text-muted-foreground text-xs tabular-nums">
                {data.length - 1} rows · {data[0].length - 1} series
              </span>
            </div>
            <div className="flex min-h-0 flex-1 flex-col *:data-[slot=table-container]:max-h-full *:data-[slot=table-container]:overflow-auto *:data-[slot=table-container]:rounded-lg *:data-[slot=table-container]:border">
              {grid(true)}
            </div>
            {pager}
          </div>
          <DialogFooter className="items-center">
            {(problem || invalid) && (
              <p
                role="alert"
                className="me-auto text-destructive-foreground text-sm"
              >
                {problem || invalid}
              </p>
            )}
            <Button onClick={() => setWide(false)}>Done</Button>
          </DialogFooter>
        </DialogPopup>
      </Dialog>

      <ConfirmDialog
        open={asking}
        close={() => ask(false)}
        title="Replace current data?"
        description="Your table will be replaced with sample data. You can undo this."
        action="Replace"
        onConfirm={() => {
          go(0);
          patch({ data: sample(c.type).data });
        }}
      />
    </aside>
  );
}
