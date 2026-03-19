const fs = require('fs');
const path = require('path');

console.log('--- Environment Verification Script ---');
console.log('Current working directory:', process.cwd());

const envPath = path.join(process.cwd(), '.env.local');
console.log('Looking for .env.local at:', envPath);

if (fs.existsSync(envPath)) {
    console.log('[SUCCESS] .env.local file found.');
    const content = fs.readFileSync(envPath, 'utf8');
    const lines = content.split('\n');
    
    const requiredVars = [
        'NEXT_PUBLIC_SUPABASE_URL',
        'NEXT_PUBLIC_SUPABASE_ANON_KEY',
        'SUPABASE_SERVICE_ROLE_KEY',
        'NEXT_PUBLIC_ADMIN_EMAIL'
    ];
    
    requiredVars.forEach(v => {
        const found = lines.find(line => line.startsWith(v + '='));
        if (found) {
            const value = found.split('=')[1].trim();
            if (value && value !== 'your_supabase_project_url' && value !== 'your_supabase_anon_key') {
                console.log(`[OK] ${v} is set (starts with: ${value.substring(0, 5)}...)`);
            } else {
                console.log(`[WARNING] ${v} is set but appears to have placeholder values.`);
            }
        } else {
            console.log(`[ERROR] ${v} is MISSING from .env.local`);
        }
    });

    // Check if Service Role and Anon key are identical (common mistake)
    const anonLine = lines.find(line => line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY='));
    const serviceLine = lines.find(line => line.startsWith('SUPABASE_SERVICE_ROLE_KEY='));
    if (anonLine && serviceLine) {
        const anon = anonLine.split('=')[1].trim();
        const service = serviceLine.split('=')[1].trim();
        if (anon === service && anon !== '') {
            console.log('\n[CRITICAL ERROR] Your ANON_KEY and SERVICE_ROLE_KEY are identical.');
            console.log('The Service Role key is the SECRET key for bypassing RLS. They must be different.');
        }
    }

} else {
    console.log('[ERROR] .env.local NOT FOUND in this directory.');
    console.log('Listing files in current directory:');
    console.log(fs.readdirSync(process.cwd()));
}

console.log('---------------------------------------');
