revoke insert,
update,
delete,
truncate,
references,
trigger on public.posts
from
    anon,
    authenticated;

revoke all on public.wall_rate_limits
from
    anon,
    authenticated;
