import sys
from pathlib import Path
folder=Path(__file__).resolve().parent
sys.path.insert(0, str(folder))
if len(sys.argv) > 1 and Path(sys.argv[1]).is_dir():
    sys.path.insert(0, sys.argv[1])
import creatures, habitat, deep, reef
reef.export()
