import sys
import os

# Add root directory to sys.path so backend module can be imported cleanly during pytest
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))
