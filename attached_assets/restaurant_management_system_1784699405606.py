"""
Restaurant Management System - modern Python Tkinter desktop app.

A single-window billing application with three sections:
  1. Enter Details  - customer info + add food items to the bill
  2. Numeric Keypad - a small on-screen calculator
  3. Bill Area      - a nicely formatted, printable bill

Only the Python standard library (tkinter) is used, so it runs anywhere
Python is installed. Run it with:

    python restaurant_management_system.py
"""

import os
import random
import datetime
from tkinter import (
    Tk, Frame, Label, Entry, Button, Canvas, StringVar, messagebox,
)

# --- Restaurant details shown on top of every bill ---
RESTAURANT_NAME = "Yummy Restaurant"
RESTAURANT_ADDRESS = "Main Street, Mumbai"
RESTAURANT_CONTACT = "+91 9876543210"

# --- Colour palette (a clean orange & white theme) ---
APP_BG = "#eef1f5"
CARD_BG = "#ffffff"
BORDER = "#dfe4ea"
BANNER = "#e8620e"
NAVY = "#1f2d3d"
ORANGE = "#f57c1f"
ORANGE_DARK = "#e8620e"
GREEN = "#2fa84f"
GREEN_DARK = "#268a41"
BLUE = "#2f80ed"
BLUE_DARK = "#1f6fd6"
RED = "#e74c3c"
RED_DARK = "#cf4436"
FIELD_BG = "#f7f9fb"
MUTED = "#5a6b7b"

FONT = "Segoe UI"


class RestaurantApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Restaurant Management System")
        self.root.geometry("1024x740")
        self.root.minsize(980, 700)
        self.root.config(bg=APP_BG)

        # Each entry: {name, qty, cost, total}
        self.items = []

        # ----- Orange title banner -----
        banner = Frame(root, bg=BANNER)
        banner.pack(fill="x")
        Label(
            banner, text="Restaurant Management System",
            font=(FONT, 22, "bold"), bg=BANNER, fg="white", pady=12,
        ).pack()

        # ----- Main body: left details, right keypad + bill -----
        body = Frame(root, bg=APP_BG)
        body.pack(fill="both", expand=True, padx=14, pady=14)
        body.grid_columnconfigure(0, weight=0)
        body.grid_columnconfigure(1, weight=1)
        body.grid_rowconfigure(0, weight=1)

        self._build_details(body)

        right = Frame(body, bg=APP_BG)
        right.grid(row=0, column=1, sticky="nsew", padx=(14, 0))
        right.grid_rowconfigure(1, weight=1)
        right.grid_columnconfigure(0, weight=1)

        self._build_keypad(right)
        self._build_bill_area(right)

        # Fill auto fields (bill number + date) for the first bill.
        self.reset()

    # ------------------------------------------------------------------
    # Small helpers for a consistent "card" look
    # ------------------------------------------------------------------
    def _card(self, parent):
        return Frame(
            parent, bg=CARD_BG, highlightbackground=BORDER,
            highlightthickness=1, bd=0,
        )

    def _section_header(self, parent, icon, title):
        header = Frame(parent, bg=CARD_BG)
        Label(header, text=icon, font=(FONT, 14), bg=CARD_BG, fg=ORANGE_DARK).pack(side="left")
        Label(
            header, text=title, font=(FONT, 13, "bold"),
            bg=CARD_BG, fg=NAVY,
        ).pack(side="left", padx=(8, 0))
        return header

    def _make_button(self, parent, text, icon, bg, bg_active, command):
        return Button(
            parent, text=f"{icon}  {text}", command=command,
            font=(FONT, 11, "bold"), bg=bg, fg="white",
            activebackground=bg_active, activeforeground="white",
            relief="flat", bd=0, cursor="hand2", pady=8,
        )

    # ------------------------------------------------------------------
    # Left card: "Enter Details"
    # ------------------------------------------------------------------
    def _build_details(self, parent):
        card = self._card(parent)
        card.grid(row=0, column=0, sticky="nsew")

        inner = Frame(card, bg=CARD_BG)
        inner.pack(fill="both", expand=True, padx=18, pady=16)

        self._section_header(inner, "\U0001F4CB", "Enter Details").pack(anchor="w", pady=(0, 12))

        self.bill_no_var = StringVar()
        self.name_var = StringVar()
        self.contact_var = StringVar()
        self.date_var = StringVar()
        self.item_var = StringVar()
        self.qty_var = StringVar(value="1")
        self.cost_var = StringVar(value="0")

        fields = [
            ("Bill Number :", self.bill_no_var, True),
            ("Customer name :", self.name_var, False),
            ("Customer contact :", self.contact_var, False),
            ("Date :", self.date_var, True),
            ("Items purchased :", self.item_var, False),
            ("Item quantity :", self.qty_var, False),
            ("Cost of one :", self.cost_var, False),
        ]

        form = Frame(inner, bg=CARD_BG)
        form.pack(fill="x")
        form.grid_columnconfigure(0, weight=0)
        form.grid_columnconfigure(1, weight=1)

        for i, (label, var, readonly) in enumerate(fields):
            Label(
                form, text=label, font=(FONT, 10, "bold"),
                bg=CARD_BG, fg=MUTED, anchor="w",
            ).grid(row=i, column=0, sticky="w", pady=8, padx=(0, 10))

            entry = Entry(
                form, textvariable=var, font=(FONT, 11),
                relief="flat", bg=FIELD_BG,
                highlightthickness=1, highlightbackground=BORDER,
                highlightcolor=ORANGE, disabledbackground="#eef0f3",
                disabledforeground="#444",
            )
            if readonly:
                entry.config(state="disabled")
            entry.grid(row=i, column=1, sticky="ew", ipady=5, pady=8)

        # --- Action buttons in a 2-column grid ---
        btns = Frame(inner, bg=CARD_BG)
        btns.pack(fill="x", pady=(16, 0))
        btns.grid_columnconfigure(0, weight=1)
        btns.grid_columnconfigure(1, weight=1)

        defs = [
            ("Add", "\u2795", ORANGE, ORANGE_DARK, self.add_item),
            ("Clear", "\u21BB", ORANGE, ORANGE_DARK, self.clear_item_fields),
            ("Reset", "\u21BB", ORANGE, ORANGE_DARK, self.reset),
            ("Generate Bill", "\U0001F4C4", GREEN, GREEN_DARK, self.generate_bill),
            ("Save Bill", "\U0001F4BE", BLUE, BLUE_DARK, self.save_bill),
            ("Exit", "\u23FB", RED, RED_DARK, self.root.quit),
        ]
        for index, (text, icon, bg, bg_active, command) in enumerate(defs):
            r, c = divmod(index, 2)
            self._make_button(btns, text, icon, bg, bg_active, command).grid(
                row=r, column=c, sticky="ew", padx=5, pady=5
            )

    # ------------------------------------------------------------------
    # Right top card: "Numeric Keypad" (a small calculator)
    # ------------------------------------------------------------------
    def _build_keypad(self, parent):
        card = self._card(parent)
        card.grid(row=0, column=0, sticky="ew", pady=(0, 14))

        inner = Frame(card, bg=CARD_BG)
        inner.pack(fill="x", padx=18, pady=16)

        self._section_header(inner, "\U0001F522", "Numeric Keypad").pack(anchor="w", pady=(0, 12))

        self.calc_var = StringVar()
        Entry(
            inner, textvariable=self.calc_var, font=(FONT, 16),
            relief="flat", bg=FIELD_BG, justify="right",
            highlightthickness=1, highlightbackground=BORDER, highlightcolor=ORANGE,
        ).pack(fill="x", ipady=8, pady=(0, 12))

        grid = Frame(inner, bg=CARD_BG)
        grid.pack(fill="x")
        for c in range(4):
            grid.grid_columnconfigure(c, weight=1)

        buttons = [
            ("7", "8", "9", "+"),
            ("4", "5", "6", "-"),
            ("1", "2", "3", "*"),
            ("0", ".", "/", "="),
        ]
        for r, row in enumerate(buttons):
            for c, char in enumerate(row):
                Button(
                    grid, text=char, font=(FONT, 13, "bold"),
                    bg="#f4f6f8", fg=NAVY, activebackground="#e6eaf0",
                    relief="flat", bd=0, cursor="hand2",
                    highlightthickness=1, highlightbackground=BORDER,
                    command=lambda ch=char: self.calc_press(ch),
                ).grid(row=r, column=c, sticky="ew", ipady=12, padx=5, pady=5)

    # ------------------------------------------------------------------
    # Right bottom card: "Bill Area"
    # ------------------------------------------------------------------
    def _build_bill_area(self, parent):
        card = self._card(parent)
        card.grid(row=1, column=0, sticky="nsew")

        inner = Frame(card, bg=CARD_BG)
        inner.pack(fill="both", expand=True, padx=18, pady=16)

        self._section_header(inner, "\U0001F9FE", "Bill Area").pack(anchor="w", pady=(0, 10))

        # The bill contents are drawn inside this frame by render_bill().
        self.bill_body = Frame(inner, bg=CARD_BG)
        self.bill_body.pack(fill="both", expand=True)

    # ------------------------------------------------------------------
    # Calculator logic
    # ------------------------------------------------------------------
    def calc_press(self, char):
        if char == "=":
            try:
                self.calc_var.set(str(eval(self.calc_var.get())))
            except Exception:
                self.calc_var.set("Error")
        else:
            if self.calc_var.get() == "Error":
                self.calc_var.set("")
            self.calc_var.set(self.calc_var.get() + char)

    # ------------------------------------------------------------------
    # Bill logic
    # ------------------------------------------------------------------
    def add_item(self):
        name = self.item_var.get().strip()
        if not name:
            messagebox.showerror("Missing item", "Please enter an item name.")
            return
        try:
            qty = int(self.qty_var.get())
            cost = float(self.cost_var.get())
        except ValueError:
            messagebox.showerror("Invalid input", "Quantity and cost must be numbers.")
            return
        if qty <= 0:
            messagebox.showerror("Invalid quantity", "Quantity must be greater than 0.")
            return
        if cost <= 0:
            messagebox.showerror("Invalid cost", "Cost must be greater than 0.")
            return

        self.items.append({"name": name, "qty": qty, "cost": cost, "total": qty * cost})
        messagebox.showinfo("Item added", f"'{name}' added to the bill.")
        self.clear_item_fields()

    def clear_item_fields(self):
        self.item_var.set("")
        self.qty_var.set("1")
        self.cost_var.set("0")

    def grand_total(self):
        return sum(item["total"] for item in self.items)

    def _dashed_line(self, parent):
        """Draw a thin dashed separator line spanning the bill width."""
        canvas = Canvas(parent, height=2, bg=CARD_BG, highlightthickness=0)
        canvas.pack(fill="x", pady=6)
        canvas.bind(
            "<Configure>",
            lambda e, cv=canvas: (
                cv.delete("all"),
                cv.create_line(0, 1, e.width, 1, fill="#c8ccd0", dash=(4, 3)),
            ),
        )
        return canvas

    def _meta_row(self, parent, label, value, value_color=NAVY, bold_value=False):
        row = Frame(parent, bg=CARD_BG)
        row.pack(fill="x", anchor="w", pady=1)
        Label(row, text=label, font=(FONT, 10), bg=CARD_BG, fg=MUTED).pack(side="left")
        Label(
            row, text=value,
            font=(FONT, 10, "bold" if bold_value else "normal"),
            bg=CARD_BG, fg=value_color,
        ).pack(side="left", padx=(4, 0))

    def generate_bill(self):
        name = self.name_var.get().strip()
        if not name:
            messagebox.showerror("Missing customer", "Please enter the customer name.")
            return
        if not self.items:
            messagebox.showerror("Empty bill", "Please add at least one item.")
            return

        # Clear any previous bill.
        for widget in self.bill_body.winfo_children():
            widget.destroy()

        b = self.bill_body

        # --- Restaurant header (centered) ---
        Label(b, text=RESTAURANT_NAME, font=(FONT, 14, "bold"), bg=CARD_BG, fg=NAVY).pack()
        Label(b, text=RESTAURANT_ADDRESS, font=(FONT, 10), bg=CARD_BG, fg="#3a4a59").pack()
        Label(b, text=f"Contact: {RESTAURANT_CONTACT}", font=(FONT, 10), bg=CARD_BG, fg="#3a4a59").pack()

        self._dashed_line(b)

        # --- Bill meta info ---
        meta = Frame(b, bg=CARD_BG)
        meta.pack(fill="x")
        self._meta_row(meta, "Bill No.:", self.bill_no_var.get())
        self._meta_row(meta, "Customer Name:", name, value_color=GREEN_DARK, bold_value=True)
        self._meta_row(meta, "Customer Contact:", self.contact_var.get() or "-")
        self._meta_row(meta, "Date:", self.date_var.get())

        self._dashed_line(b)

        # --- Items table (4 aligned columns) ---
        table = Frame(b, bg=CARD_BG)
        table.pack(fill="x")
        table.grid_columnconfigure(0, weight=4, uniform="col")
        table.grid_columnconfigure(1, weight=2, uniform="col")
        table.grid_columnconfigure(2, weight=1, uniform="col")
        table.grid_columnconfigure(3, weight=2, uniform="col")

        headers = ["Item Name", "Per Unit (\u20B9)", "Qty", "Total (\u20B9)"]
        anchors = ["w", "center", "center", "e"]
        for c, (text, anchor) in enumerate(zip(headers, anchors)):
            Label(
                table, text=text, font=(FONT, 10, "bold"),
                bg=CARD_BG, fg=ORANGE_DARK, anchor=anchor,
            ).grid(row=0, column=c, sticky="ew", pady=(0, 4))

        for i, item in enumerate(self.items, start=1):
            values = [
                item["name"],
                f"{item['cost']:.2f}",
                str(item["qty"]),
                f"{item['total']:.2f}",
            ]
            for c, (text, anchor) in enumerate(zip(values, anchors)):
                Label(
                    table, text=text, font=(FONT, 10),
                    bg=CARD_BG, fg="#2b2b2b", anchor=anchor,
                ).grid(row=i, column=c, sticky="ew", pady=1)

        self._dashed_line(b)

        # --- Grand total row ---
        total_row = Frame(b, bg=CARD_BG)
        total_row.pack(fill="x")
        Label(total_row, text="Grand Total", font=(FONT, 12, "bold"), bg=CARD_BG, fg=NAVY).pack(side="left")
        Label(
            total_row, text=f"\u20B9 {self.grand_total():.2f}",
            font=(FONT, 12, "bold"), bg=CARD_BG, fg=NAVY,
        ).pack(side="right")

        Label(
            b, text="Thank you! Please visit again.",
            font=(FONT, 10, "italic"), bg=CARD_BG, fg=MUTED,
        ).pack(pady=(14, 0))

    def save_bill(self):
        if not self.items:
            messagebox.showerror("Nothing to save", "Please add items and generate the bill first.")
            return

        # Build a plain-text version of the bill for the file.
        lines = [
            RESTAURANT_NAME.center(52),
            RESTAURANT_ADDRESS.center(52),
            ("Contact: " + RESTAURANT_CONTACT).center(52),
            "=" * 52,
            f"Bill No.: {self.bill_no_var.get()}",
            f"Customer Name: {self.name_var.get()}",
            f"Customer Contact: {self.contact_var.get()}",
            f"Date: {self.date_var.get()}",
            "=" * 52,
            f"{'Item Name':<20}{'Per Unit':>10}{'Qty':>8}{'Total':>12}",
            "-" * 52,
        ]
        for item in self.items:
            lines.append(
                f"{item['name']:<20}{item['cost']:>10.2f}{item['qty']:>8}{item['total']:>12.2f}"
            )
        lines.append("-" * 52)
        lines.append(f"{'Grand Total':<38}{self.grand_total():>12.2f}")
        lines.append("=" * 52)
        lines.append("Thank you! Please visit again.".center(52))

        folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bills")
        os.makedirs(folder, exist_ok=True)
        filename = os.path.join(folder, f"bill_{self.bill_no_var.get()}.txt")
        with open(filename, "w", encoding="utf-8") as f:
            f.write("\n".join(lines))

        messagebox.showinfo("Saved", f"Bill saved to:\n{filename}")

    def reset(self):
        """Start a brand new bill: clear everything and make a new number/date."""
        self.items = []
        self.bill_no_var.set(str(random.randint(1000, 9999)))
        self.date_var.set(datetime.datetime.now().strftime("%d/%m/%Y %I:%M %p"))
        self.name_var.set("")
        self.contact_var.set("")
        self.clear_item_fields()
        self.calc_var.set("")
        for widget in self.bill_body.winfo_children():
            widget.destroy()
        Label(
            self.bill_body,
            text="No bill generated yet.\nAdd items and click \u201CGenerate Bill\u201D.",
            font=(FONT, 10), bg=CARD_BG, fg="#9aa7b3", justify="center",
        ).pack(pady=40)


if __name__ == "__main__":
    window = Tk()
    RestaurantApp(window)
    window.mainloop()
