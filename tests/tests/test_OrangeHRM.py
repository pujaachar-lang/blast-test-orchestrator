from pytest_bdd import scenarios
from step_defs.OrangeHRM.generated_steps import *

# T — TRIGGER: Link feature file to step definitions
scenarios('../features/OrangeHRM/generated.feature')
