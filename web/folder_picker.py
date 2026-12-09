"""Run the native folder dialog in a disposable process."""

import json
import os
import sys
import tkinter
from tkinter import filedialog


def main():
    root = tkinter.Tk()
    try:
        root.withdraw()
        if os.name == "nt":
            root.attributes("-topmost", True)
        selected = filedialog.askdirectory(parent=root, title=sys.argv[1], mustexist=True)
    finally:
        root.destroy()
    print(json.dumps(selected or None))


if __name__ == "__main__":
    main()
